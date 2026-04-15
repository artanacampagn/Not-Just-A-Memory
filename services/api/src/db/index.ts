export type MembershipRole = 'admin' | 'contributor' | 'viewer';

export const db = {
  users: {
    async findById(id: string) {
      return { id, email: 'user@example.com', displayName: 'Demo User' };
    }
  },
  personaMemberships: {
    async find({ personaId, userId }: { personaId: string; userId: string }) {
      return { personaId, userId, role: 'admin' as MembershipRole };
    }
  },
  consentRecords: {
    async findLatest(personaId: string) {
      return { personaId, status: 'granted', scope: ['chat', 'upload', 'memory'] };
    }
  },
  ingestionJobs: {
    async create(input: Record<string, unknown>) {
      return { id: crypto.randomUUID(), ...input };
    }
  },
  conversationSessions: {
    async findById(id: string) {
      return { id, userId: 'user-1', recentMessages: [] as Array<{ role: string; content: string }> };
    },
    async increment() {
      return true;
    }
  },
  messages: {
    async createMany(_messages: unknown[]) {
      return true;
    }
  }
};
