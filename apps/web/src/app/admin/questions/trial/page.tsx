import { subjects } from "../../../../content/editorial";
import { BankTrialSettingsAdmin } from "./BankTrialSettingsAdmin";

/** Server shell: passes Persian subject titles to the admin trial settings screen. */
export default function AdminQuestionBankTrialPage() {
  return <BankTrialSettingsAdmin subjects={subjects.map((subject) => ({ code: subject.slug, title: subject.title }))} />;
}
