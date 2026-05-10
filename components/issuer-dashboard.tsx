"use client";
// ============================================================
// Credora — IssuerDashboard Component
// Full credential issuance form with AI and Solana
// ============================================

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { motion, AnimatePresence } from "framer-motion";
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import {
  Sparkles,
  Send,
  Plus,
  X,
  CheckCircle,
  ExternalLink,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

import { CREDENTIAL_TYPES } from "@/lib/constants";
import { generateCredentialHash } from "@/lib/hash";
import { isValidSolanaAddress } from "@/lib/utils";
import type { CredentialFormData, AIGeneratedContent, CredentialType } from "@/types";

interface IssuerDashboardProps {
  issuerWallet: string;
}

type Step = "form" | "ai" | "preview" | "issuing" | "success";

export function IssuerDashboard({ issuerWallet }: IssuerDashboardProps) {
  useWallet();

  const [form, setForm] = useState<CredentialFormData>({
    recipientName: "",
    recipientWallet: "",
    title: "",
    credentialType: "hackathon",
    basicDescription: "",
    issuerName: "",
    skills: [],
    evidenceUrl: "",
  });

  const [step, setStep] = useState<Step>("form");
  const [skillInput, setSkillInput] = useState("");
  const [aiContent, setAiContent] = useState<AIGeneratedContent | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [issueLoading, setIssueLoading] = useState(false);
  const [successData, setSuccessData] = useState<{
    credentialId: string;
    txSig: string;
  } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateForm = (key: keyof CredentialFormData, value: string | string[]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const addSkill = () => {
    const skill = skillInput.trim();
    if (skill && !form.skills.includes(skill)) {
      updateForm("skills", [...form.skills, skill]);
    }
    setSkillInput("");
  };

  const removeSkill = (skill: string) => {
    updateForm("skills", form.skills.filter((s) => s !== skill));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.recipientName.trim()) newErrors.recipientName = "Required";
    if (!form.recipientWallet.trim()) newErrors.recipientWallet = "Required";
    else if (!isValidSolanaAddress(form.recipientWallet))
      newErrors.recipientWallet = "Invalid Solana address";
    if (!form.title.trim()) newErrors.title = "Required";
    if (!form.basicDescription.trim()) newErrors.basicDescription = "Required";
    if (!form.issuerName.trim()) newErrors.issuerName = "Required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleGenerateAI = async () => {
    if (!validateForm()) return;
    setAiLoading(true);
    setAiError("");
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          type: form.credentialType,
          description: form.basicDescription,
          issuerName: form.issuerName,
          recipientName: form.recipientName,
          skills: form.skills,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setAiContent(data.data);
      const merged = Array.from(new Set([...form.skills, ...data.data.skills]));
      updateForm("skills", merged);
      setStep("ai");
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "AI generation failed");
    } finally {
      setAiLoading(false);
    }
  };

  const handleIssue = async () => {
    if (!validateForm()) return;
    setIssueLoading(true);
    setStep("issuing");

    try {
      const issuedAt = new Date().toISOString();
      const credentialHash = await generateCredentialHash({
        issuerWallet,
        recipientWallet: form.recipientWallet,
        title: form.title,
        credentialType: form.credentialType,
        aiDescription: aiContent?.professionalDescription || form.basicDescription,
        skills: form.skills,
        issuedAt,
      });

      const saveRes = await fetch("/api/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          issuerWallet,
          recipientWallet: form.recipientWallet,
          recipientName: form.recipientName,
          issuerName: form.issuerName,
          title: form.title,
          credentialType: form.credentialType,
          basicDescription: form.basicDescription,
          professionalDescription: aiContent?.professionalDescription,
          skills: form.skills,
          evidenceUrl: form.evidenceUrl,
          credentialHash,
          linkedinSummary: aiContent?.linkedinSummary,
          level: aiContent?.level?.toLowerCase(),
        }),
      });

      const saveData = await saveRes.json();
      if (!saveData.success) throw new Error(saveData.error);

      setSuccessData({
        credentialId: saveData.data.id,
        txSig: saveData.data.transaction_signature || "",
      });
      setStep("success");
    } catch (err) {
      console.error("Issue error:", err);
      setAiError(err instanceof Error ? err.message : "Failed to issue credential");
      setStep("ai");
    } finally {
      setIssueLoading(false);
    }
  };

  if (step === "success" && successData) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto max-w-lg text-center"
      >
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 border-4 border-white shadow-xl overflow-hidden">
          <DotLottieReact
            src="https://lottie.host/cc890793-63ea-4545-a022-6a55aa818b43/R1iv1xUC5i.lottie"
            loop={false}
            autoplay
          />
        </div>
        <h2 className="mb-2 text-3xl font-extrabold text-slate-900">Credential Issued!</h2>
        <p className="mb-8 text-slate-600 font-medium">
          The credential has been registered and is publicly verifiable.
        </p>

        <Card className="mb-8 border-slate-200 shadow-sm text-left">
          <CardContent className="p-6 space-y-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Credential ID</p>
              <code className="text-sm font-medium text-blue-600 break-all bg-blue-50 px-2 py-1 rounded">
                {successData.credentialId}
              </code>
            </div>
            <Separator className="bg-slate-200" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Recipient</p>
              <p className="text-base font-semibold text-slate-900">{form.recipientName}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Skills</p>
              <div className="flex flex-wrap gap-2">
                {form.skills.map((s) => (
                  <span key={s} className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-xs font-bold">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3">
          <Button
            asChild
            className="w-full h-14 rounded-2xl bg-blue-600 text-base font-bold shadow-lg shadow-blue-600/20 hover:bg-blue-700"
          >
            <a href={`/verify/${successData.credentialId}`} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-2" />
              View Verification Page
            </a>
          </Button>
          <Button
            variant="outline"
            className="w-full h-14 rounded-2xl border-slate-200 text-slate-700 text-base font-bold hover:bg-slate-50"
            onClick={() => {
              setStep("form");
              setForm({
                recipientName: "", recipientWallet: "", title: "",
                credentialType: "hackathon", basicDescription: "", issuerName: "", skills: [], evidenceUrl: "",
              });
              setAiContent(null);
              setSuccessData(null);
            }}
          >
            Issue Another Credential
          </Button>
        </div>
      </motion.div>
    );
  }

  if (step === "issuing") {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-6">
        <div className="flex h-32 w-32 items-center justify-center rounded-3xl bg-slate-50 border border-slate-100 shadow-sm overflow-hidden">
          <DotLottieReact
            src="/lock-cpu.json"
            loop
            autoplay
          />
        </div>
        <div className="text-center">
          <p className="text-xl font-bold text-slate-900">Issuing on Solana...</p>
          <p className="text-sm font-medium text-slate-500 mt-2">Saving metadata and generating cryptographic hash</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* ============ FORM COLUMN ============ */}
      <div className="lg:col-span-2 space-y-6">
        <Card className="border-slate-200 shadow-sm overflow-hidden rounded-[2rem]">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-8 py-6">
            <CardTitle className="text-2xl font-extrabold text-slate-900">Credential Details</CardTitle>
            <CardDescription className="text-slate-500 font-medium">Basic information about the credential being issued</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 p-8">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-3">
                <Label htmlFor="recipientName" className="text-sm font-bold text-slate-700">Recipient Name *</Label>
                <Input
                  id="recipientName"
                  placeholder="e.g. Jordy Andress"
                  value={form.recipientName}
                  onChange={(e) => updateForm("recipientName", e.target.value)}
                  className={`h-12 rounded-xl border-slate-200 bg-slate-50 px-4 text-slate-900 focus-visible:ring-blue-600 ${errors.recipientName ? "border-red-500 ring-red-500" : ""}`}
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="issuerName" className="text-sm font-bold text-slate-700">Issuer / Organization *</Label>
                <Input
                  id="issuerName"
                  placeholder="e.g. DevPack3, MIT, Platzi"
                  value={form.issuerName}
                  onChange={(e) => updateForm("issuerName", e.target.value)}
                  className={`h-12 rounded-xl border-slate-200 bg-slate-50 px-4 text-slate-900 focus-visible:ring-blue-600 ${errors.issuerName ? "border-red-500 ring-red-500" : ""}`}
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="recipientWallet" className="text-sm font-bold text-slate-700">Recipient Wallet Address *</Label>
              <Input
                id="recipientWallet"
                placeholder="Solana pubkey e.g. Fg6PaFpo..."
                value={form.recipientWallet}
                onChange={(e) => updateForm("recipientWallet", e.target.value)}
                className={`h-12 rounded-xl border-slate-200 bg-slate-50 px-4 font-mono text-sm text-slate-900 focus-visible:ring-blue-600 ${errors.recipientWallet ? "border-red-500 ring-red-500" : ""}`}
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="title" className="text-sm font-bold text-slate-700">Credential Title *</Label>
              <Input
                id="title"
                placeholder="e.g. AI Hackathon Winner"
                value={form.title}
                onChange={(e) => updateForm("title", e.target.value)}
                className={`h-12 rounded-xl border-slate-200 bg-slate-50 px-4 text-slate-900 focus-visible:ring-blue-600 ${errors.title ? "border-red-500 ring-red-500" : ""}`}
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="type" className="text-sm font-bold text-slate-700">Credential Type *</Label>
              <select
                id="type"
                value={form.credentialType}
                onChange={(e) => updateForm("credentialType", e.target.value as CredentialType)}
                className="flex h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {CREDENTIAL_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <Label htmlFor="description" className="text-sm font-bold text-slate-700">Basic Description *</Label>
              <Textarea
                id="description"
                placeholder="Briefly describe what the recipient did or achieved..."
                rows={4}
                value={form.basicDescription}
                onChange={(e) => updateForm("basicDescription", e.target.value)}
                className={`rounded-xl border-slate-200 bg-slate-50 p-4 text-slate-900 focus-visible:ring-blue-600 ${errors.basicDescription ? "border-red-500 ring-red-500" : ""}`}
              />
            </div>
          </CardContent>
        </Card>

        {/* Skills */}
        <Card className="border-slate-200 shadow-sm rounded-[2rem]">
          <CardHeader className="px-8 pt-8 pb-4">
            <CardTitle className="text-xl font-extrabold text-slate-900">Skills</CardTitle>
            <CardDescription className="text-slate-500 font-medium">Add skills manually or let AI extract them automatically</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 px-8 pb-8">
            <div className="flex gap-3">
              <Input
                placeholder="e.g. Solana, React, Rust..."
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") { e.preventDefault(); addSkill(); }
                }}
                className="h-12 rounded-xl border-slate-200 bg-slate-50 px-4"
              />
              <Button variant="outline" className="h-12 w-12 rounded-xl border-slate-200" onClick={addSkill}>
                <Plus className="h-5 w-5" />
              </Button>
            </div>
            {form.skills.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {form.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700"
                  >
                    {skill}
                    <button onClick={() => removeSkill(skill)} className="rounded-full hover:bg-slate-200 p-0.5">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Section */}
        <AnimatePresence>
          {step === "ai" && aiContent && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <Card className="border-indigo-100 bg-indigo-50/50 rounded-[2rem] overflow-hidden">
                <CardHeader className="px-8 pt-8 pb-4">
                  <CardTitle className="flex items-center gap-2 text-xl font-extrabold text-indigo-900">
                    <Sparkles className="h-5 w-5 text-indigo-600" />
                    AI-Enhanced Content
                  </CardTitle>
                  <CardDescription className="text-indigo-700/70 font-medium">Generated by AI — review before issuing</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5 px-8 pb-8">
                  <div className="rounded-2xl bg-white p-5 shadow-sm border border-indigo-100">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-indigo-400">PROFESSIONAL DESCRIPTION</p>
                    <p className="text-sm font-medium text-slate-700 leading-relaxed">
                      {aiContent.professionalDescription}
                    </p>
                  </div>
                  
                  <div className="rounded-2xl bg-white p-5 shadow-sm border border-indigo-100">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-indigo-400">LINKEDIN SUMMARY</p>
                    <p className="text-sm font-medium text-slate-700 leading-relaxed italic">
                      &ldquo;{aiContent.linkedinSummary}&rdquo;
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="rounded-2xl bg-white p-4 shadow-sm border border-indigo-100 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 mb-1">LEVEL</p>
                      <p className="font-bold text-slate-900">{aiContent.level}</p>
                    </div>
                    <div className="rounded-2xl bg-white p-4 shadow-sm border border-indigo-100 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 mb-1">CATEGORY</p>
                      <p className="font-bold text-slate-900">{aiContent.category}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {aiError && (
          <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
            <AlertCircle className="h-5 w-5 shrink-0" />
            {aiError}
          </div>
        )}
      </div>

      {/* ============ SIDEBAR ============ */}
      <div className="space-y-6">
        <Card className="rounded-[2rem] border-slate-200 shadow-sm overflow-hidden">
          <CardContent className="p-8 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="font-extrabold text-slate-900 text-lg">AI Enhancement</h3>
            </div>
            <p className="text-sm font-medium text-slate-500 leading-relaxed">
              Generate a professional description, extract skill tags, and create a LinkedIn summary automatically.
            </p>
            <Button
              className="w-full h-12 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-md shadow-indigo-600/20"
              onClick={handleGenerateAI}
              disabled={aiLoading}
            >
              {aiLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" />
                  Generate with AI
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="rounded-[2rem] border-slate-200 shadow-sm overflow-hidden bg-slate-900 text-white">
          <CardContent className="p-8 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                <Send className="h-5 w-5 text-white" />
              </div>
              <h3 className="font-extrabold text-white text-lg">Issue on Solana</h3>
            </div>
            <p className="text-sm font-medium text-white/70 leading-relaxed">
              Register a cryptographic hash of this credential. Your wallet will sign the transaction.
            </p>
            <Button
              className="w-full h-12 rounded-xl bg-white text-slate-900 font-bold hover:bg-slate-100"
              onClick={handleIssue}
              disabled={issueLoading}
            >
              {issueLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin text-slate-900" />
                  Issuing...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-5 w-5" />
                  Issue on Solana
                </>
              )}
            </Button>
            <p className="text-[10px] font-bold text-white/40 text-center uppercase tracking-wider pt-2">
              Network: Devnet · Program: credora_registry
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
