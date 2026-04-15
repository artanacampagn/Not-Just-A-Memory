import { Router } from 'express';
import multer from 'multer';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { authenticate, requirePermission } from '../middleware/auth.js';
import { requireConsent } from '../middleware/consent.js';
import { publishJob } from '../queue/publisher.js';
import { db } from '../db/index.js';

const router = Router({ mergeParams: true });
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 100_000_000 } });
const s3 = new S3Client({ region: 'us-east-1' });

router.post('/upload', authenticate, requirePermission('memory:write'), requireConsent(['upload']), upload.array('files', 20), async (req, res) => {
  const { personaId } = req.params;
  const jobs: string[] = [];

  for (const file of (req.files as Express.Multer.File[]) ?? []) {
    const key = `raw/${personaId}/${Date.now()}-${file.originalname}`;

    await s3.send(new PutObjectCommand({
      Bucket: process.env.S3_BUCKET ?? 'njam-dev',
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
      ServerSideEncryption: 'aws:kms',
      Metadata: { personaId, uploadedBy: (req as any).user.id, originalName: file.originalname }
    }));

    const job = await db.ingestionJobs.create({
      personaId,
      submittedBy: (req as any).user.id,
      source: 'file_upload',
      rawLocation: `s3://${process.env.S3_BUCKET ?? 'njam-dev'}/${key}`,
      status: 'queued'
    });

    await publishJob('ingestion', {
      jobId: job.id,
      personaId,
      s3Uri: (job as any).rawLocation,
      mimeType: file.mimetype
    });

    jobs.push(job.id as string);
  }

  return res.json({ jobs, message: `${jobs.length} file(s) queued for processing` });
});

export default router;
