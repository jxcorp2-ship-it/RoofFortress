/**
 * Privacy policy and terms. Ported from legacy/*.html (2026-11-27). Changes: removed the
 * "fully licensed and insured" claim, leak repair and algae/moss removal; privacy now lists
 * what the new site really uses (Vercel Analytics, Resend email, optional Twilio texts).
 */
export type LegalSection = { title: string; paras?: string[]; list?: string[]; after?: string[] };
export type LegalDoc = { title: string; metaDescription: string; updated: string; sections: LegalSection[] };

const contact = ["Email: hello@rooffortress.com", "Phone: (775) 303-1672", "Website: rooffortress.com"];

export const privacy: LegalDoc = {
  title: "Privacy Policy",
  metaDescription:
    "How Roof Fortress collects, uses and protects the information you share when you request a free roof inspection in Reno, Sparks, Carson City or Lake Tahoe.",
  updated: "2026-11-27",
  sections: [
    {
      title: "1. Who we are",
      paras: [
        'Roof Fortress ("we," "us," or "our") is a locally owned roof rejuvenation company based in Verdi, Nevada, serving Reno, Sparks, Carson City, Incline Village and the Nevada side of Lake Tahoe. Our website is rooffortress.com. You can reach us at hello@rooffortress.com or (775) 303-1672.',
      ],
    },
    {
      title: "2. Information we collect",
      paras: ["We only collect information you give us directly. This includes:"],
      list: [
        "Contact information: name, phone number and email address submitted through our inspection request form, roof quiz or notify-me form.",
        "Property information: address, roof type and roof age submitted when scheduling an inspection.",
        "Scheduling preferences: preferred date and time for a visit.",
        "Optional notes: any details you choose to share about your roof or property (for example, gate codes or visible damage).",
      ],
      after: [
        "We don't use cookies for tracking and don't run advertising pixels. Like every website, our host keeps standard server logs (IP address, browser type, pages visited).",
      ],
    },
    {
      title: "3. How we use your information",
      paras: ["We use the information you give us only to:"],
      list: [
        "Schedule and confirm your free roof inspection.",
        "Contact you about your inspection, quote or roofing service.",
        "Let you know when a service you asked about launches.",
        "Send follow-up messages about your request or a completed service.",
      ],
      after: ["We do not sell, rent, trade or share your personal information with third parties for marketing. Full stop."],
    },
    {
      title: "4. How we store and protect your data",
      paras: [
        "Form submissions are sent securely over HTTPS and delivered to our private inbox. Your contact and property information is kept only as long as needed to handle your request, or as required by law. We don't store payment information.",
      ],
    },
    {
      title: "5. Third-party services",
      paras: ["Our website is hosted on Vercel, which keeps standard server logs under its own privacy policy. We also use:"],
      list: [
        "Vercel Web Analytics: counts page visits without cookies and without identifying you.",
        "Resend: delivers form submissions to our inbox by email.",
        "Twilio (if enabled): sends us a text alert when a form is submitted.",
      ],
      after: ["We don't use Google Analytics, Facebook Pixel or any behavioral tracking tools."],
    },
    {
      title: "6. Your rights",
      paras: ["You have the right to:"],
      list: [
        "Ask what personal information we hold about you.",
        "Ask us to correct inaccurate information.",
        "Ask us to delete your information from our records.",
        "Opt out of follow-up messages at any time by replying to any message or calling us.",
      ],
      after: ["To use any of these rights, contact us at hello@rooffortress.com."],
    },
    {
      title: "7. Children's privacy",
      paras: [
        "Our services aren't directed at children under 13, and we don't knowingly collect their personal information. If you believe we have, contact us and we'll delete it.",
      ],
    },
    {
      title: "8. Changes to this policy",
      paras: ['We may update this policy from time to time. When we do, we change the "Last updated" date at the top of this page.'],
    },
    { title: "9. Contact us", paras: ["Questions about this policy? Contact us:"], list: contact },
  ],
};

export const terms: LegalDoc = {
  title: "Terms of Service",
  metaDescription:
    "Terms for using rooffortress.com and Roof Fortress services: free inspections, quotes, the 6-year rejuvenation warranty, payment, liability and Nevada law.",
  updated: "2026-11-28",
  sections: [
    {
      title: "1. Agreement to terms",
      paras: [
        'By using the Roof Fortress website at rooffortress.com ("Site") or by scheduling or receiving any service from Roof Fortress ("Company," "we," "us"), you agree to these Terms of Service. If you don\'t agree, please don\'t use our Site or services.',
      ],
    },
    {
      title: "2. Services",
      paras: [
        "Roof Fortress provides residential roof rejuvenation, free roof inspections and roof maintenance plans in Northern Nevada. Metal roof screw-down and roof coating services, including for commercial roofs, are planned and will be offered once available. Descriptions of services on this Site are for information. Actual scope, pricing and eligibility are set on site after a free inspection.",
      ],
    },
    {
      title: "3. Free inspections and quotes",
      paras: [
        "Scheduling a free inspection creates no obligation to buy any service. Quotes given after an inspection are valid for 30 days unless stated otherwise in writing. We may decline service at our discretion.",
      ],
    },
    {
      title: "4. Service warranty",
      paras: ["Roof Fortress provides a 6-year written warranty on GreenSoy™ rejuvenation treatments, subject to these conditions:"],
      list: [
        "The warranty covers defects in the rejuvenation treatment itself: premature shingle degradation caused by the treatment.",
        "It doesn't cover pre-existing damage, structural issues, storm damage, damage from foot traffic, or roofs that weren't eligible for treatment when it was applied.",
        "The warranty is transferable: it stays with the home and passes to the next owner if you sell.",
        "Up to 4 treatments may be applied over the life of a qualifying roof. Each treatment carries its own 6-year warranty term.",
        "Warranty claims must be sent in writing to hello@rooffortress.com within the warranty period.",
      ],
    },
    {
      title: "5. Payment and rescheduling",
      paras: [
        "Payment is due when the service is complete unless agreed otherwise in writing. We accept cash, check and major credit cards. Please give at least 24 hours' notice if you need to reschedule. Repeated no-shows may lead to a trip fee for future visits.",
      ],
    },
    {
      title: "6. Limitation of liability",
      paras: ["If our crew directly causes damage during a service, we will repair it or compensate you for it. We are not liable for:"],
      list: [
        "Pre-existing damage or hidden defects not disclosed before service.",
        "Damage from conditions outside our control (weather events, structural failure).",
        "Indirect, incidental or consequential damages of any kind.",
      ],
      after: ["Our total liability for any claim won't exceed the amount you paid for the specific service the claim is about."],
    },
    {
      title: "7. Website use",
      paras: ["You may use this Site for lawful purposes only. You agree not to:"],
      list: [
        "Reproduce, copy or redistribute Site content without written permission.",
        "Submit false or misleading information through any form.",
        "Try to gain unauthorized access to any part of the Site or our systems.",
        "Use automated tools to scrape or extract data from the Site.",
      ],
      after: ["All content on this Site, including text, images, logos and design, is owned by or licensed to Roof Fortress and protected by copyright law."],
    },
    {
      title: "8. Third-party links",
      paras: ["Our Site may link to other websites. We don't control those sites and aren't responsible for their content or privacy practices. A link doesn't mean we endorse them."],
    },
    {
      title: "9. Governing law",
      paras: [
        "These Terms are governed by the laws of the State of Nevada. Any disputes about these Terms or our services will be resolved in the courts of Washoe County, Nevada, and you consent to jurisdiction there.",
      ],
    },
    {
      title: "10. Changes to these terms",
      paras: ["We may update these Terms at any time. Changes take effect when posted here with a new date."],
    },
    { title: "11. Contact us", paras: ["Questions about these Terms? Reach us at:"], list: contact },
  ],
};
