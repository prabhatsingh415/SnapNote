import LegalScreen, { Section } from "../../src/components/legal/LegalLayout";

export default function TermsScreen() {
  return (
    <LegalScreen
      title="Terms of Service"
      heading="Simple rules for using SnapNote."
      intro="These Terms of Service govern your access to and use of the SnapNote application. By using SnapNote, you agree to these terms."
      footerNote={
        "Last updated: January 2, 2027.\n For privacy-related questions, \n contact snapnote.help@gmail.com. \n © 2027 Prabhat Singh. All rights reserved."
      }
    >
      <Section number="01" title="Acceptance of Terms">
        By creating an account or using SnapNote, you agree to these Terms of
        Service and our Privacy Policy.
        {"\n\n"}
        If you do not agree with these terms, you should not use SnapNote.
      </Section>

      <Section number="02" title="Your Account">
        SnapNote currently provides account authentication through Google
        Sign-In.
        {"\n\n"}
        You are responsible for maintaining the security of your Google account
        and for activity carried out through your SnapNote account. You should
        provide accurate account information and notify us if you believe your
        account has been accessed without authorization.
      </Section>

      <Section number="03" title="Your Content and Ownership">
        You retain ownership of the notes, descriptions, photographs, and other
        content you create or upload to SnapNote.
        {"\n\n"}
        You grant SnapNote limited permission to store, process, synchronize,
        display, and export your content solely as necessary to provide the
        application's features and services.
        {"\n\n"}
        We do not claim ownership of your personal content.
      </Section>

      <Section number="04" title="Acceptable Use">
        You agree to use SnapNote lawfully and responsibly.
        {"\n\n"}
        You must not:
        {"\n\n"}- Use SnapNote for unlawful, fraudulent, or harmful activities.
        {"\n"}- Upload content that infringes another person's rights.
        {"\n"}- Attempt to access another user's account or information without
        authorization.
        {"\n"}- Interfere with the application's operation, infrastructure, or
        security.
        {"\n"}- Use SnapNote to distribute malware or other harmful material.
      </Section>

      <Section number="05" title="User Content and Responsibility">
        You are responsible for the content you create, store, and export
        through SnapNote.
        {"\n\n"}
        You must ensure that your content does not violate applicable laws or
        the rights of other people, including copyright, privacy, and
        intellectual property rights.
        {"\n\n"}
        SnapNote does not currently provide public sharing of user notes.
        However, you may export notes as PDF files and share those files using
        your device's available sharing options. You are responsible for how you
        distribute exported files.
      </Section>

      <Section number="06" title="Service Availability and Data">
        We aim to keep SnapNote reliable and available, but we cannot guarantee
        uninterrupted, error-free, or continuous operation.
        {"\n\n"}
        Features may be changed, temporarily unavailable, or discontinued for
        maintenance, security, technical, or operational reasons.
        {"\n\n"}
        You are responsible for managing copies of any content you export
        outside the application. Exported files are not automatically deleted
        when your SnapNote account is deleted.
      </Section>

      <Section number="07" title="Third-Party Services">
        SnapNote relies on third-party services, including Google for
        authentication and Supabase for backend infrastructure, database, and
        file storage.
        {"\n\n"}
        The availability and use of these services may be governed by their
        respective terms and privacy policies. We do not control services
        operated independently by these providers.
      </Section>

      <Section number="08" title="Intellectual Property and Third-Party Assets">
        SnapNote's original application code, branding, interface design, and
        other original materials are developed by or for the individual
        developer, Prabhat Singh, unless otherwise stated.
        {"\n\n"}
        The application may include third-party libraries, fonts, icons,
        illustrations, and other resources that are owned by their respective
        creators and are used under their applicable licences.
        {"\n\n"}
        Such third-party materials remain subject to their respective
        intellectual property rights, licence terms, and attribution
        requirements.
        {"\n\n"}
        You may not copy, modify, or commercially exploit protected parts of
        SnapNote without appropriate authorization or permission under
        applicable law.
      </Section>

      <Section number="09" title="Account Deletion">
        You may delete your SnapNote account through the Delete Account option
        available inside the application.
        {"\n\n"}
        After successful deletion, your account and associated user data are
        removed from our active backend systems, and local app data is cleared
        through the application's deletion process.
        {"\n\n"}
        Files that you previously exported or saved outside SnapNote are not
        automatically deleted and remain your responsibility.
      </Section>

      <Section number="10" title="Suspension or Termination">
        You may stop using SnapNote at any time.
        {"\n\n"}
        We may restrict or terminate access where reasonably necessary to
        address misuse, protect the security of the service or other users,
        comply with applicable law, or respond to serious violations of these
        terms.
      </Section>

      <Section number="11" title="Disclaimer">
        SnapNote is provided on an "as is" and "as available" basis, to the
        extent permitted by applicable law.
        {"\n\n"}
        We do not guarantee that the application will always be available,
        error-free, compatible with every device, or suitable for every
        particular purpose.
      </Section>

      <Section number="12" title="Limitation of Liability">
        To the maximum extent permitted by applicable law, the developer will
        not be liable for indirect, incidental, special, or consequential
        damages arising from the use of or inability to use SnapNote.
        {"\n\n"}
        Nothing in these terms excludes or limits liability that cannot legally
        be excluded or limited under applicable law.
      </Section>

      <Section number="13" title="Changes to These Terms">
        We may update these Terms of Service as SnapNote evolves or as legal
        requirements change.
        {"\n\n"}
        Updated terms will be made available through the application or another
        appropriate publication method. Continued use of SnapNote after updated
        terms take effect constitutes acceptance where permitted by applicable
        law.
      </Section>

      <Section number="14" title="Governing Law">
        These Terms of Service are governed by the laws of India, subject to
        applicable legal protections and requirements.
        {"\n\n"}
        Disputes relating to these terms will be subject to the jurisdiction of
        competent courts in India.
      </Section>

      <Section number="15" title="Contact">
        If you have questions about these Terms of Service or the use of
        SnapNote, contact:
        {"\n\n"}
        Email: snapnote.help@gmail.com
        {"\n\n"}
        Developer: Prabhat Singh
      </Section>
    </LegalScreen>
  );
}
