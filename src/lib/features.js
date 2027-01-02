// Commercial & Super Admin feature gates — dormant (false) by default for open testing.
// All multi-tenant RLS isolation (auth.uid() + gym_id) remains strictly active regardless of these flags.
// Flip to true via env vars (or future Super Admin config) when enabling manual approval & paid plans.
export const FEATURE_FLAGS = {
  enforceApprovalGate: import.meta.env.VITE_ENFORCE_APPROVAL_GATE === 'true',
  enforceMemberLimit: import.meta.env.VITE_ENFORCE_MEMBER_LIMIT === 'true',
  freeTierMemberLimit: 5,
  openTestingMemberLimit: 100000,
}
