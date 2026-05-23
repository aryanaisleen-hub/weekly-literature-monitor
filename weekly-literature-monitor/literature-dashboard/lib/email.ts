import nodemailer from "nodemailer";
import type { LiteratureData } from "./types";

export function buildWeeklyEmailHtml(data: LiteratureData) {
  const appUrl = process.env.APP_BASE_URL || "http://localhost:3000";
  const top = data.items.slice(0, 10);
  const rows = top
    .map(
      (item) => `
        <li style="margin:0 0 16px;">
          <strong>${item.title}</strong><br/>
          <span>${item.journal || "Unknown journal"} | ${item.publicationDate || "No date"} | Score ${item.relevanceScore}</span><br/>
          <span>${item.aiSummary?.relationToAcp || item.abstract.slice(0, 220)}</span><br/>
          <a href="${appUrl}/literature/${item.id}">Open in dashboard</a>
        </li>`
    )
    .join("");

  return `
    <div style="font-family:Arial,sans-serif;line-height:1.55;color:#172033;">
      <h2>Weekly literature monitor</h2>
      <p>Updated ${data.generatedAt}. Found ${data.items.length} relevant papers from the last ${data.days} days.</p>
      <ol>${rows}</ol>
      <p><a href="${appUrl}/weekly">View weekly summary</a></p>
    </div>`;
}

export async function sendWeeklyEmail(data: LiteratureData) {
  if (!process.env.SMTP_HOST || !process.env.MAIL_TO) {
    console.warn("SMTP_HOST or MAIL_TO is not configured; skipping email.");
    return;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER
      ? {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      : undefined
  });

  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: process.env.MAIL_TO,
    subject: `Weekly literature monitor: ${data.items.length} papers`,
    html: buildWeeklyEmailHtml(data)
  });
}
