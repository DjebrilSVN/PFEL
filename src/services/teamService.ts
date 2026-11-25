export interface TeamInvitation {
  id: string;
  courseId: string;
  assignmentId: string;
  assignmentTitle: string;
  fromStudentId: string;
  fromStudentName: string;
  fromStudentEmail?: string;
  fromStudentAvatar?: string;
  toStudentId: string;
  toStudentName: string;
  toStudentEmail?: string;
  toStudentAvatar?: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

const STORAGE_KEY = 'pfel_team_invitations_v1';

export const teamService = {
  getAllInvitations(): TeamInvitation[] {
    try {
      if (typeof window === 'undefined') return [];
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn('Failed to read team invitations:', e);
    }
    return [];
  },

  saveInvitations(invitations: TeamInvitation[]): void {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(invitations));
        window.dispatchEvent(new CustomEvent('pfel_team_invitations_update'));
      }
    } catch (e) {
      console.warn('Failed to save team invitations:', e);
    }
  },

  getPendingInvitationsForStudent(studentNameOrId: string, studentEmail?: string): TeamInvitation[] {
    const all = this.getAllInvitations();
    const query = (studentNameOrId || '').toLowerCase().trim();
    const emailQuery = (studentEmail || '').toLowerCase().trim();

    return all.filter((inv) => {
      if (inv.status !== 'pending') return false;
      const toName = inv.toStudentName.toLowerCase();
      const matchTo =
        (query && toName.includes(query)) ||
        (query && query.includes(toName)) ||
        (query && inv.toStudentId.toLowerCase() === query) ||
        (emailQuery && inv.toStudentEmail?.toLowerCase() === emailQuery);
      return Boolean(matchTo);
    });
  },

  getInvitationsForStudent(studentNameOrId: string, studentEmail?: string): TeamInvitation[] {
    return this.getPendingInvitationsForStudent(studentNameOrId, studentEmail);
  },

  getSentInvitations(fromStudentIdOrName: string): TeamInvitation[] {
    const all = this.getAllInvitations();
    const query = (fromStudentIdOrName || '').toLowerCase().trim();
    return all.filter(
      (inv) =>
        inv.fromStudentId.toLowerCase() === query ||
        inv.fromStudentName.toLowerCase().includes(query) ||
        query.includes(inv.fromStudentName.toLowerCase())
    );
  },

  getActiveInvitation(
    courseId: string,
    assignmentId: string,
    currentStudentNameOrId: string,
    currentEmail?: string
  ): TeamInvitation | null {
    const all = this.getAllInvitations();
    const normCourse = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const query = (currentStudentNameOrId || '').toLowerCase().trim();
    const emailQuery = (currentEmail || '').toLowerCase().trim();

    const match = all.find((inv) => {
      const cMatch =
        inv.courseId.toLowerCase().replace(/[^a-z0-9]/g, '') === normCourse ||
        inv.courseId.toLowerCase().includes(normCourse) ||
        normCourse.includes(inv.courseId.toLowerCase().replace(/[^a-z0-9]/g, ''));
      const aMatch = inv.assignmentId === assignmentId;
      if (!cMatch || !aMatch) return false;

      const fromName = inv.fromStudentName.toLowerCase();
      const toName = inv.toStudentName.toLowerCase();

      const isParticipant =
        (query && inv.fromStudentId.toLowerCase() === query) ||
        (query && fromName.includes(query)) ||
        (query && query.includes(fromName)) ||
        (emailQuery && inv.fromStudentEmail?.toLowerCase() === emailQuery) ||
        (query && inv.toStudentId.toLowerCase() === query) ||
        (query && toName.includes(query)) ||
        (query && query.includes(toName)) ||
        (emailQuery && inv.toStudentEmail?.toLowerCase() === emailQuery);

      return isParticipant && (inv.status === 'pending' || inv.status === 'accepted');
    });

    return match || null;
  },

  getActiveInvitations(
    courseId: string,
    assignmentId: string,
    currentStudentNameOrId: string,
    currentEmail?: string
  ): TeamInvitation[] {
    const all = this.getAllInvitations();
    const normCourse = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const query = (currentStudentNameOrId || '').toLowerCase().trim();
    const emailQuery = (currentEmail || '').toLowerCase().trim();

    return all.filter((inv) => {
      const cMatch =
        inv.courseId.toLowerCase().replace(/[^a-z0-9]/g, '') === normCourse ||
        inv.courseId.toLowerCase().includes(normCourse) ||
        normCourse.includes(inv.courseId.toLowerCase().replace(/[^a-z0-9]/g, ''));
      const aMatch = inv.assignmentId === assignmentId;
      if (!cMatch || !aMatch) return false;

      const fromName = inv.fromStudentName.toLowerCase();
      const toName = inv.toStudentName.toLowerCase();

      const isParticipant =
        (query && inv.fromStudentId.toLowerCase() === query) ||
        (query && fromName.includes(query)) ||
        (query && query.includes(fromName)) ||
        (emailQuery && inv.fromStudentEmail?.toLowerCase() === emailQuery) ||
        (query && inv.toStudentId.toLowerCase() === query) ||
        (query && toName.includes(query)) ||
        (query && query.includes(toName)) ||
        (emailQuery && inv.toStudentEmail?.toLowerCase() === emailQuery);

      return isParticipant && (inv.status === 'pending' || inv.status === 'accepted');
    });
  },

  sendInvitation(
    payload: Omit<TeamInvitation, 'id' | 'createdAt' | 'status'>
  ): TeamInvitation {
    const all = this.getAllInvitations();
    // Remove existing pending/declined invitation between same students for same assignment
    const filtered = all.filter(
      (inv) =>
        !(
          inv.assignmentId === payload.assignmentId &&
          ((inv.fromStudentId === payload.fromStudentId && inv.toStudentId === payload.toStudentId) ||
           (inv.fromStudentId === payload.toStudentId && inv.toStudentId === payload.fromStudentId))
        )
    );

    const newInv: TeamInvitation = {
      ...payload,
      id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    this.saveInvitations([newInv, ...filtered]);
    return newInv;
  },

  respondToInvitation(invitationId: string, accept: boolean): boolean {
    const all = this.getAllInvitations();
    const updated = all.map((inv) =>
      inv.id === invitationId
        ? { ...inv, status: (accept ? 'accepted' : 'declined') as 'accepted' | 'declined' }
        : inv
    );
    this.saveInvitations(updated);
    return true;
  },

  cancelInvitation(invitationId: string): void {
    const all = this.getAllInvitations();
    const updated = all.filter((inv) => inv.id !== invitationId);
    this.saveInvitations(updated);
  },
};
