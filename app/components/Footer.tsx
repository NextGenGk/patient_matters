"use client";

import React from "react";
import MeadowRiseFooter from "@/components/ui/meadow-rise-footer";
import { GooglePlayBadge } from "@/components/ui/google-play-badge";

export default function Footer() {
  return (
    <MeadowRiseFooter
      name="AuraSutra"
      brandHref="/"
      logo={
        <img
          src="/AuraSutra-Full-WhiteText-Transparent.png"
          alt="AuraSutra Logo"
          className="h-12 sm:h-14 w-auto object-contain"
        />
      }
      heading=""
      subheading=""
      cta={null}
      tagline="AI-powered doctor discovery, live OPD queues, and digital care across Chhattisgarh."
      newsletter={true}
      placeholder="Enter your email address"
      successMessage="Subscription Successful! Welcome to Chhattisgarh's practitioner directory updates."
      columns={[
        {
          title: "Explore",
          links: [
            { label: "Home", href: "/" },
            { label: "Features", href: "/#features" },
            { label: "Infrastructure", href: "/#synced-care" },
            { label: "Comparison", href: "/#comparison" },
            { label: "FAQ", href: "/#faq" },
          ],
        },
        {
          title: "Get the App",
          content: (
            <div className="space-y-4">
              <div>
                <h4 className="mb-2.5 text-[18px] font-semibold tracking-[-0.01em] text-[#eef1e6]">
                  For Patient
                </h4>
                <GooglePlayBadge variant="footer" />
              </div>
              <div>
                <h4 className="mb-2.5 text-[18px] font-semibold tracking-[-0.01em] text-[#eef1e6]">
                  For Doctor
                </h4>
                <GooglePlayBadge variant="footer" />
              </div>
            </div>
          ),
        },
        {
          title: "Contact Info",
          links: [
            { label: "Bhilai, Chhattisgarh, India", href: "/contact" },
            { label: "+91 90396 17893", href: "tel:+919039617893" },
            { label: "+91 75829 85761", href: "tel:+917582985761" },
            {
              label: "support@aurasutra.org",
              href: "mailto:support@aurasutra.org",
            },
            {
              label: "grievance@aurasutra.org",
              href: "mailto:grievance@aurasutra.org",
            },
          ],
        },
      ]}
      socialTitle="Social"
      socials={[
        {
          icon: "linkedin",
          label: "LinkedIn",
          href: "https://www.linkedin.com/company/frequnsync/about",
        },
        {
          icon: "instagram",
          label: "Instagram",
          href: "https://www.instagram.com/frequnsync/",
        },
        {
          icon: "youtube",
          label: "YouTube",
          href: "https://www.youtube.com/@FrequnSync-Genz",
        },
      ]}
      copyright={
        <>
          © <span suppressHydrationWarning>{new Date().getFullYear()}</span> AuraSutra · A{" "}
          <a
            href="https://www.frequnsync.online/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white font-semibold hover:underline underline-offset-2"
          >
            FrequnSync Genz
          </a>{" "}
          Product. All rights reserved.
        </>
      }
      legal={[
        { label: "Patient Privacy", href: "/privacy-policy" },
        { label: "Doctor Privacy", href: "/doctor/privacy-policy" },
        { label: "Delete Account", href: "/delete-account" },
        { label: "Doctor Deletion", href: "/doctor/delete-account" },
        { label: "Terms", href: "/terms-and-conditions" },
        { label: "Refunds", href: "/refund-policy" },
        { label: "Disclaimer", href: "/disclaimer" },
        { label: "Our Vision", href: "/vision" },
        { label: "Contact", href: "/contact" },
      ]}
      preset="meadow"
      palette={{
        sky: ["#f2faf5", "#e4f5ec"],
        haze: "#d8efe2",
        glow: "#f2faf5",
        hills: [
          ["#c6ebd6", "#a4dcba"],
          ["#a4dcba", "#76c597"],
          ["#76c597", "#2ea05a"],
          ["#2ea05a", "#22854a"],
          ["#22854a", "#16522e"],
          ["#16522e", "#0a2e1a"],
        ],
        ground: "#0a2e1a",
        ink: "#0a2e1a",
        sub: "#16522e",
        pill: "#22854a",
        pillInk: "#ffffff",
        text: "#f2faf5",
        muted: "#a4dcba",
        line: "rgba(198, 235, 214, 0.18)",
      }}
      fontFamily="var(--font-body)"
      serifFamily="var(--font-display)"
    />
  );
}
