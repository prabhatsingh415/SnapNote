import LegalScreen, { Section } from "../../src/components/legal/LegalLayout";

export default function PrivacyPolicyScreen() {
  return (
    <LegalScreen
      title="Privacy Policy"
      heading="Your privacy matters."
      intro="This Privacy Policy explains how SnapNote collects, uses, stores, and protects your information when you use our application."
      footerNote={
        "Last updated: January 2, 2027.\n For privacy-related questions, \n contact snapnote.help@gmail.com. \n © 2027 Prabhat Singh. All rights reserved."
      }
    >
      <Section number="01" title="Information We Collect">
        When you sign in to SnapNote using Google, we may receive information
        made available by Google, including your name, email address, Google
        account identifier, and profile photo, depending on your account and
        Google permissions.
        {"\n\n"}
        When you use SnapNote, we collect the content you create, including your
        notes, descriptions, and photographs.
        {"\n\n"}
        We also store information associated with your notes, such as note
        identifiers, user identifiers, and creation and update timestamps.
      </Section>

      <Section number="02" title="How We Use Your Information">
        We use your information to:
        {"\n\n"}- Authenticate you and manage your account.
        {"\n"}- Create, display, edit, and organize your notes.
        {"\n"}- Store and synchronize your notes and photographs.
        {"\n"}- Maintain your data across supported devices.
        {"\n"}- Respond to support requests and maintain the security of the
        service.
        {"\n\n"}
        We do not currently use your information for targeted advertising or
        behavioural analytics.
      </Section>

      <Section number="03" title="Photos and User Content">
        SnapNote is a photo-first note-taking application. You may save a
        photograph together with a description and other note information.
        {"\n\n"}
        Your notes and photographs are stored locally on your device and may
        also be synchronized to our cloud infrastructure.
        {"\n\n"}
        We process this content only as necessary to provide and maintain
        SnapNote. We do not claim ownership of the content you create.
      </Section>

      <Section number="04" title="Google Authentication">
        SnapNote currently uses Google Sign-In for account authentication.
        During sign-in, we may receive the account information that Google makes
        available to the application, such as your name, email address, account
        identifier, and profile photo where permitted.
        {"\n\n"}
        Your use of Google Sign-In is also subject to Google's own privacy
        policy and terms of service.
      </Section>

      <Section number="05" title="Data Storage and Security">
        SnapNote uses a local SQLite database to store your notes and associated
        information on your device.
        {"\n\n"}
        For cloud synchronization, SnapNote uses Supabase services, including
        authentication, database, and file storage infrastructure. Your
        synchronized notes and photographs may be stored on these services.
        {"\n\n"}
        We take reasonable technical and organizational measures to protect
        information against unauthorized access, loss, alteration, and
        disclosure. However, no method of electronic storage or transmission can
        guarantee absolute security.
      </Section>

      <Section number="06" title="Data Sharing and Third Parties">
        We do not sell your personal information.
        {"\n\n"}
        We rely on third-party infrastructure providers, including Google for
        authentication and Supabase for backend services, database hosting, and
        file storage. Information is processed by these providers as necessary
        to provide SnapNote.
        {"\n\n"}
        We may disclose information if required by applicable law or when
        reasonably necessary to protect the security, rights, or safety of
        SnapNote, its users, or others.
      </Section>

      <Section number="07" title="Data Retention and Account Deletion">
        Your information is retained for as long as your account remains active
        or as reasonably necessary to provide SnapNote.
        {"\n\n"}
        You can delete your account using the Delete Account option inside the
        application. When account deletion is successfully completed, your
        associated account and user data are deleted from our active backend
        systems, and your local notes and associated app data are cleared from
        the device through the application's deletion process.
        {"\n\n"}
        Information may be retained for a limited period where required by
        applicable law or necessary for legitimate security purposes.
      </Section>

      <Section number="08" title="PDF Export">
        SnapNote allows you to export your notes as PDF files.
        {"\n\n"}
        Exported PDF files are shared or saved through your device's available
        sharing and file-handling options. Once exported, these files are
        outside SnapNote's control and are not automatically deleted when you
        delete your SnapNote account.
        {"\n\n"}
        You are responsible for managing and deleting exported files from your
        device or other destinations where you choose to save them.
      </Section>

      <Section number="09" title="Analytics and Notifications">
        SnapNote does not currently use third-party analytics or advertising
        tracking services. The application also does not currently send push
        notifications.
        {"\n\n"}
        If these features are introduced in the future, this Privacy Policy may
        be updated to explain the relevant data practices.
      </Section>

      <Section number="10" title="Children's Privacy">
        SnapNote is not designed specifically for children. We do not knowingly
        collect personal information from children in violation of applicable
        privacy laws.
        {"\n\n"}
        If you believe a child has provided personal information in a manner
        that violates applicable law, please contact us so that we can review
        the matter.
      </Section>

      <Section number="11" title="Your Privacy Choices">
        You can manage the notes and photographs you create through the
        application.
        {"\n\n"}
        You may delete your account using the in-app account deletion option.
        You may also contact us with questions or requests relating to your
        personal information, subject to applicable law.
      </Section>

      <Section number="12" title="Changes to This Policy">
        We may update this Privacy Policy from time to time to reflect changes
        to SnapNote, our data practices, or applicable legal requirements.
        {"\n\n"}
        Updated versions will be made available through the application or
        another appropriate publication method. The updated date will be revised
        when changes are made.
      </Section>

      <Section number="13" title="Contact Us">
        If you have questions about this Privacy Policy, your personal
        information, or SnapNote's data practices, contact:
        {"\n\n"}
        Email: snapnote.help@gmail.com
        {"\n\n"}
        Developer: Prabhat Singh.
        {"\n"}
        Country: India.
      </Section>
    </LegalScreen>
  );
}
