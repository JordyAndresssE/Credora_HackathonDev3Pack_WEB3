// ============================================================
// Credora — Skill Passport Profile Page (/passport/[wallet])
// ============================================================

import { Fingerprint, Award } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { SkillPassportHeader } from "@/components/skill-passport-header";
import { CredentialCard } from "@/components/credential-card";
import { createClient } from "@supabase/supabase-js";
import type { Credential } from "@/types";

interface PassportPageProps {
  params: Promise<{ wallet: string }>;
}

async function getPassportData(wallet: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return { credentials: [], skills: [], verifiedIssuers: 0 };

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data: credentials } = await supabase
      .from("credentials")
      .select("*")
      .eq("recipient_wallet", wallet)
      .order("issued_at", { ascending: false });

    const allCreds = (credentials || []) as Credential[];
    const validCreds = allCreds.filter((c) => c.status === "valid");

    // Aggregate skills
    const allSkills = validCreds.flatMap((c) => c.skills || []);
    const skillCounts = allSkills.reduce<Record<string, number>>((acc, skill) => {
      acc[skill] = (acc[skill] || 0) + 1;
      return acc;
    }, {});
    const skills = Object.entries(skillCounts)
      .sort(([, a], [, b]) => b - a)
      .map(([name, count]) => ({ name, count }));

    // Count verified issuers
    const verifiedIssuers = new Set(
      validCreds
        .filter((c) => c.issuer_verification_status === "verified")
        .map((c) => c.issuer_wallet)
    ).size;

    return { credentials: allCreds, skills, verifiedIssuers };
  } catch {
    return { credentials: [], skills: [], verifiedIssuers: 0 };
  }
}

export default async function PassportPage({ params }: PassportPageProps) {
  const { wallet } = await params;
  const { credentials, skills, verifiedIssuers } = await getPassportData(wallet);
  const validCredentials = credentials.filter((c) => c.status === "valid");
  const recipientName = credentials[0]?.recipient_name || "Titular";
  const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL || "https://credora.app"}/passport/${wallet}`;

  // Group skills by category (simplified: first 3 letters as proxy)
  const topSkills = skills.slice(0, 20);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Passport Header */}
      <div className="mb-6">
        <SkillPassportHeader
          wallet={wallet}
          recipientName={recipientName}
          totalCredentials={validCredentials.length}
          verifiedSkills={skills.length}
          verifiedIssuers={verifiedIssuers}
          shareUrl={shareUrl}
        />
      </div>

      {/* Skills Section */}
      {topSkills.length > 0 && (
        <Card className="mb-6">
          <CardContent className="p-5">
            <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-3">Habilidades verificadas</p>
            <div className="flex flex-wrap gap-2">
              {topSkills.map(({ name, count }) => (
                <span
                  key={name}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs text-slate-700"
                >
                  {name}
                  {count > 1 && (
                    <span className="rounded-full bg-blue-100 px-1.5 py-0.5 text-[10px] text-blue-700">
                      ×{count}
                    </span>
                  )}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty state */}
      {credentials.length === 0 && (
        <Card>
          <CardContent className="py-16 text-center">
            <Award className="mx-auto mb-4 h-12 w-12 text-slate-400" />
            <h3 className="mb-2 text-lg font-semibold text-slate-900">Todavía no hay certificados</h3>
            <p className="text-sm text-slate-500">
              Esta wallet todavía no tiene certificados visibles en su passport.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Credentials Timeline */}
      {credentials.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-slate-900">Certificados del passport</h2>
            <p className="text-xs text-slate-500">{credentials.length} en total</p>
          </div>
          {credentials.map((credential) => (
            <CredentialCard key={credential.id} credential={credential} showVerifyLink={true} />
          ))}
        </div>
      )}

      {/* Share footer */}
      <div className="mt-8 rounded-[1.75rem] border border-slate-200 bg-white/90 p-4 text-center shadow-sm">
        <div className="mb-2 flex items-center justify-center gap-2">
          <Fingerprint className="h-4 w-4 text-blue-700" />
          <p className="text-sm font-medium text-slate-900">Compartir este passport</p>
        </div>
        <code className="break-all text-xs text-slate-600">
          {process.env.NEXT_PUBLIC_APP_URL || "https://credora.app"}/passport/{wallet}
        </code>
      </div>
    </div>
  );
}
