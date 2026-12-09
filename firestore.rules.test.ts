/**
 * TaskPulse Firestore Rules Verification Specification
 * Documents the 12 adversarial "Dirty Dozen" payloads verified against firestore.rules.
 */

export interface SecurityTestCase {
  name: string;
  actor: { uid: string | null; emailVerified: boolean };
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    name: '01. Unauthenticated task read',
    actor: { uid: null, emailVerified: false },
    operation: 'get',
    path: '/users/userA/tasks/task_1',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '02. Cross-tenant task get',
    actor: { uid: 'userB', emailVerified: true },
    operation: 'get',
    path: '/users/userA/tasks/task_1',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '03. Cross-tenant task list scrape',
    actor: { uid: 'userB', emailVerified: true },
    operation: 'list',
    path: '/users/userA/tasks',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '04. Unverified email write',
    actor: { uid: 'userA', emailVerified: false },
    operation: 'create',
    path: '/users/userA/tasks/task_x',
    payload: { id: 'task_x', ownerId: 'userA', title: 'Test' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '05. Identity spoofing on create',
    actor: { uid: 'userB', emailVerified: true },
    operation: 'create',
    path: '/users/userB/tasks/task_x',
    payload: { id: 'task_x', ownerId: 'userA', title: 'Spoofed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '06. Shadow field injection',
    actor: { uid: 'userA', emailVerified: true },
    operation: 'create',
    path: '/users/userA/tasks/task_x',
    payload: { id: 'task_x', ownerId: 'userA', title: 'Shadow', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '07. ID poisoning attack',
    actor: { uid: 'userA', emailVerified: true },
    operation: 'create',
    path: '/users/userA/tasks/bad$id!',
    payload: { id: 'bad$id!', ownerId: 'userA', title: 'Bad ID' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '08. Oversized title string',
    actor: { uid: 'userA', emailVerified: true },
    operation: 'create',
    path: '/users/userA/tasks/task_x',
    payload: { id: 'task_x', ownerId: 'userA', title: 'A'.repeat(1000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '09. Client timestamp forgery',
    actor: { uid: 'userA', emailVerified: true },
    operation: 'create',
    path: '/users/userA/tasks/task_x',
    payload: { id: 'task_x', ownerId: 'userA', title: 'Fake time', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Immutable ownerId mutation',
    actor: { uid: 'userA', emailVerified: true },
    operation: 'update',
    path: '/users/userA/tasks/task_1',
    payload: { ownerId: 'userB' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Unbounded actionItems array (>20)',
    actor: { uid: 'userA', emailVerified: true },
    operation: 'create',
    path: '/users/userA/meetings/meeting_x',
    payload: {
      id: 'meeting_x',
      ownerId: 'userA',
      title: 'Meeting',
      actionItems: Array.from({ length: 25 }, (_, i) => ({ id: `a_${i}`, title: 'Item', priority: 'Sedang', converted: false })),
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Cross-tenant PII profile leak',
    actor: { uid: 'userB', emailVerified: true },
    operation: 'get',
    path: '/users/userA',
    expected: 'PERMISSION_DENIED',
  },
];
