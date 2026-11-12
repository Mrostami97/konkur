// The bank's free trial (src/modules/access/bank-trial.ts) opens every subject to a new
// account. Most specs check what an account without access sees, so the trial is off
// unless a spec turns it on itself (BANK_TRIAL_DAYS read at call time).
if (process.env.BANK_TRIAL_DAYS === undefined) process.env.BANK_TRIAL_DAYS = "0";
