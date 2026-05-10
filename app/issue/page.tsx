"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import {
  AlertCircle,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  Plus,
  Send,
  Shield,
  Sparkles,
  X,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Stepper } from "@/components/stepper";
import { IssuerStatusCard } from "@/components/issuer-status-card";
import { ConnectWalletButton } from "@/components/connect-wallet-button";
import { CREDENTIAL_TYPES, ISSUER_TYPES } from "@/lib/constants";
import { getProgram } from "@/lib/anchor";
import { deriveCredentialPDA, getExplorerUrl, PROGRAM_ID } from "@/lib/solana";
import { isValidSolanaAddress } from "@/lib/utils";
import type { AIGeneratedContent, CredentialType, IssuerType, VerifiedIssuer } from "@/types";

const STEPS = [
  { id: 1, label: "Emisor y receptor" },
  { id: 2, label: "Certificado" },
  { id: 3, label: "Revisar y emitir" },
];

type TxState =
  | "idle"
  | "waiting_signature"
  | "tx_pending"
  | "registering"
  | "saving"
  | "success"
  | "failed";

const TX_MESSAGES: Record<TxState, string> = {
  idle: "",
  waiting_signature: "Esperando firma de la wallet...",
  tx_pending: "Enviando transacción...",
  registering: "Registrando en Solana Devnet...",
  saving: "Guardando certificado...",
  success: "Certificado emitido.",
  failed: "La transacción falló.",
};

export default function IssuePage() {
  const { connected, publicKey, signTransaction, signAllTransactions } = useWallet();

  const [step, setStep] = useState(1);
  const [issuerData, setIssuerData] = useState<VerifiedIssuer | null>(null);
  const [issuerProfileType, setIssuerProfileType] = useState<IssuerType>("university");

  const [recipientName, setRecipientName] = useState("");
  const [recipientWallet, setRecipientWallet] = useState("");
  const [issuerName, setIssuerName] = useState("");
  const [title, setTitle] = useState("");
  const [credentialType, setCredentialType] = useState<CredentialType>("course");
  const [basicDescription, setBasicDescription] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");

  const [aiContent, setAiContent] = useState<AIGeneratedContent | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const [credentialHash, setCredentialHash] = useState("");
  const [issuedAt, setIssuedAt] = useState("");
  const [txState, setTxState] = useState<TxState>("idle");
  const [successData, setSuccessData] = useState<{ id: string; txSig?: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const walletStr = publicKey?.toBase58() ?? "";
  const isSelfIssued = recipientWallet.trim() === walletStr;

  useEffect(() => {
    if (!walletStr) return;

    fetch(`/api/issuers?wallet=${walletStr}`)
      .then((response) => response.json())
      .then((result) => {
        setIssuerData(result.data || null);

        if (result.data?.organization_name) {
          setIssuerName(result.data.organization_name);
        }

        if (result.data?.issuer_type) {
          setIssuerProfileType(result.data.issuer_type);
        }
      })
      .catch(console.error);
  }, [walletStr]);

  const resetForm = () => {
    setStep(1);
    setTxState("idle");
    setSuccessData(null);
    setAiContent(null);
    setAiError("");
    setCredentialHash("");
    setIssuedAt("");
    setRecipientName("");
    setRecipientWallet("");
    setTitle("");
    setBasicDescription("");
    setEvidenceUrl("");
    setSkills([]);
    setSkillInput("");
  };

  const addSkill = () => {
    const skill = skillInput.trim();

    if (skill && !skills.includes(skill)) {
      setSkills((current) => [...current, skill]);
    }

    setSkillInput("");
  };

  const validateStep = (currentStep: number) => {
    const nextErrors: Record<string, string> = {};

    if (currentStep === 1) {
      if (!issuerName.trim()) nextErrors.issuerName = "Ingresa el nombre del emisor";
      if (!recipientName.trim()) nextErrors.recipientName = "Ingresa el nombre del receptor";
      if (!recipientWallet.trim()) nextErrors.recipientWallet = "Ingresa la wallet del receptor";
      else if (!isValidSolanaAddress(recipientWallet)) nextErrors.recipientWallet = "Wallet de Solana inválida";
    }

    if (currentStep === 2) {
      if (!title.trim()) nextErrors.title = "Ingresa el nombre del certificado";
      if (!basicDescription.trim()) nextErrors.basicDescription = "Describe qué logró la persona";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((current) => current + 1);
    }
  };

  const handleGenerateAI = async () => {
    setAiLoading(true);
    setAiError("");

    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          type: credentialType,
          description: basicDescription,
          issuerName,
          recipientName,
          skills,
        }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error);
      }

      setAiContent(result.data);
      setSkills(Array.from(new Set([...skills, ...(result.data.skills || [])])));
    } catch (error) {
      setAiError(error instanceof Error ? error.message : "No se pudo mejorar el texto con IA");
    } finally {
      setAiLoading(false);
    }
  };

  const handleGenerateHash = async () => {
    const now = new Date().toISOString();
    setIssuedAt(now);

    const response = await fetch("/api/hash", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        issuerWallet: walletStr,
        recipientWallet,
        title,
        credentialType,
        aiDescription: aiContent?.professionalDescription || basicDescription,
        skills,
        issuedAt: now,
      }),
    });

    const result = await response.json();

    if (result.success) {
      setCredentialHash(result.data.hash);
    }
  };

  const handleIssue = async () => {
    setTxState("waiting_signature");

    try {
      if (!publicKey || !signTransaction) {
        throw new Error("La wallet no está lista para firmar");
      }

      let finalIssuedAt = issuedAt;
      let finalHash = credentialHash;

      if (!finalHash || !finalIssuedAt) {
        const now = new Date().toISOString();
        finalIssuedAt = now;

        const hashResponse = await fetch("/api/hash", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            issuerWallet: walletStr,
            recipientWallet,
            title,
            credentialType,
            aiDescription: aiContent?.professionalDescription || basicDescription,
            skills,
            issuedAt: now,
          }),
        });

        const hashResult = await hashResponse.json();

        if (!hashResult.success) {
          throw new Error(hashResult.error || "No se pudo generar el hash");
        }

        finalHash = hashResult.data.hash;
        setIssuedAt(finalIssuedAt);
        setCredentialHash(finalHash);
      }

      const recipientPubkey = new PublicKey(recipientWallet);
      const [credentialPda] = await deriveCredentialPDA(publicKey, finalHash);

      setTxState("tx_pending");

      const walletContext = {
        publicKey,
        signTransaction,
        signAllTransactions: signAllTransactions || signTransaction,
      };

      const program = getProgram(walletContext);

      const txSig = await program.methods
        .issueCredential(recipientPubkey, finalHash, title)
        .accounts({
          credential: credentialPda,
          issuer: publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      setTxState("registering");
      setTxState("saving");

      const response = await fetch("/api/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          issuerWallet: walletStr,
          recipientWallet,
          recipientName,
          issuerName,
          issuerOrganizationName: issuerData?.organization_name || issuerName,
          issuerWebsite: issuerData?.website,
          issuerType: issuerData?.issuer_type || issuerProfileType,
          issuerVerificationStatus: issuerData?.status === "verified" ? "verified" : "unverified",
          title,
          credentialType,
          basicDescription,
          aiDescription: aiContent?.professionalDescription,
          linkedinSummary: aiContent?.linkedinSummary,
          skills,
          level: aiContent?.level?.toLowerCase() || "intermediate",
          credentialHash: finalHash,
          issuedAt: finalIssuedAt,
          transactionSignature: txSig,
          credentialPda: credentialPda.toBase58(),
          programId: PROGRAM_ID.toBase58(),
        }),
      });

      const saveResult = await response.json();

      if (!saveResult.success) {
        throw new Error(saveResult.error);
      }

      setSuccessData({ id: saveResult.data.id, txSig });
      setTxState("success");
    } catch (error) {
      console.error(error);
      setAiError(error instanceof Error ? error.message : "La transacción falló");
      setTxState("failed");
    }
  };

  if (!connected) {
    return (
      <div className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto flex min-h-[80vh] max-w-5xl items-center">
          <div className="grid w-full gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[2.25rem] bg-gradient-to-br from-slate-950 to-blue-900 p-7 text-white shadow-2xl shadow-slate-900/15 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-blue-200">Emisión</p>
              <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Primero conecta la wallet del emisor.</h1>
              <p className="mt-4 text-sm leading-7 text-slate-200/85 sm:text-base">
                Esa wallet será la identidad que firma el certificado. Después eliges a quién se lo emitirás.
              </p>
            </div>

            <div className="flex items-center">
              <div className="w-full rounded-[2.25rem] border border-white/80 bg-white/88 p-7 text-center shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-8">
                <h2 className="text-2xl font-black text-slate-900">Conecta tu wallet para empezar</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  Compatible con Phantom, Solflare y Backpack.
                </p>
                <ConnectWalletButton
                  size="lg"
                  className="mt-8 h-12 w-full bg-slate-950 text-white hover:bg-slate-800"
                  label="Conectar wallet"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (txState !== "idle" && txState !== "success" && txState !== "failed") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4">
        <Loader2 className="h-12 w-12 animate-spin text-blue-700" />
        <p className="text-lg font-medium text-slate-900">{TX_MESSAGES[txState]}</p>
        <p className="text-sm text-slate-500">No cierres esta página.</p>
      </div>
    );
  }

  if (txState === "success" && successData) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="animate-pulse-glow mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border-2 border-emerald-300 bg-emerald-50">
          <CheckCircle className="h-12 w-12 text-emerald-600" />
        </div>
        <h2 className="mb-2 text-2xl font-bold text-slate-900">Certificado emitido</h2>
        <p className="mb-8 text-slate-500">
          El certificado ya fue registrado. Si el receptor abre el passport de esa wallet, debería verlo ahí.
        </p>
        <div className="flex flex-col gap-3">
          <Button asChild className="w-full">
            <Link href={`/verify/${successData.id}`}>
              <ExternalLink className="mr-2 h-4 w-4" />
              Ver página de verificación
            </Link>
          </Button>
          <Button asChild className="w-full" variant="outline">
            <Link href={`/passport/${recipientWallet}`}>
              Ver passport del receptor
            </Link>
          </Button>
          {successData.txSig && (
            <Button asChild className="w-full" variant="outline">
              <a href={getExplorerUrl(successData.txSig, "tx")} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" />
                Ver transacción en Solana
              </a>
            </Button>
          )}
          <Button variant="outline" className="w-full" onClick={resetForm}>
            Emitir otro certificado
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-slate-900 text-white">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Emitir certificado</h1>
              <p className="text-sm text-slate-500">Wallet emisora: <span className="font-mono text-blue-700">{walletStr.slice(0, 8)}...{walletStr.slice(-4)}</span></p>
            </div>
          </div>
        </div>
        {walletStr && (
          <Link href={`/passport/${walletStr}`} className="text-sm font-semibold text-blue-700 hover:text-blue-800">
            Ver mi passport conectado
          </Link>
        )}
      </div>

      <div className="mb-8">
        <Stepper steps={STEPS} currentStep={step} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {step === 1 && (
            <>
              <IssuerStatusCard issuerWallet={walletStr} />
              <Card>
                <CardHeader>
                  <CardTitle>¿Qué tipo de emisor eres?</CardTitle>
                  <CardDescription>Define si emites como universidad, academia, empresa o comunidad.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="issuerType">Tipo de emisor</Label>
                    <select
                      id="issuerType"
                      value={issuerProfileType}
                      onChange={(event) => setIssuerProfileType(event.target.value as IssuerType)}
                      className="flex h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    >
                      {ISSUER_TYPES.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="issuerName">Nombre del emisor</Label>
                    <Input
                      id="issuerName"
                      placeholder="Ej: Universidad del Pacífico"
                      value={issuerName}
                      onChange={(event) => {
                        setIssuerName(event.target.value);
                        if (errors.issuerName) setErrors((current) => ({ ...current, issuerName: "" }));
                      }}
                      className={errors.issuerName ? "border-red-500" : ""}
                    />
                    {errors.issuerName && <p className="text-xs text-red-600">{errors.issuerName}</p>}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>¿A quién emitirás el certificado?</CardTitle>
                  <CardDescription>Necesitas el nombre y la wallet del receptor.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="recipientName">Nombre del receptor</Label>
                    <Input
                      id="recipientName"
                      placeholder="Ej: Ana Torres"
                      value={recipientName}
                      onChange={(event) => {
                        setRecipientName(event.target.value);
                        if (errors.recipientName) setErrors((current) => ({ ...current, recipientName: "" }));
                      }}
                      className={errors.recipientName ? "border-red-500" : ""}
                    />
                    {errors.recipientName && <p className="text-xs text-red-600">{errors.recipientName}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="recipientWallet">Wallet del receptor</Label>
                    <Input
                      id="recipientWallet"
                      placeholder="Ej: Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg..."
                      value={recipientWallet}
                      onChange={(event) => {
                        setRecipientWallet(event.target.value);
                        if (errors.recipientWallet) setErrors((current) => ({ ...current, recipientWallet: "" }));
                      }}
                      className={`font-mono text-xs sm:text-sm ${errors.recipientWallet ? "border-red-500" : ""}`}
                    />
                    {errors.recipientWallet && <p className="text-xs text-red-600">{errors.recipientWallet}</p>}
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {step === 2 && (
            <Card>
              <CardHeader>
                <CardTitle>Datos del certificado</CardTitle>
                <CardDescription>Hazlo simple: qué es, qué logró la persona y qué skills representa.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="credentialType">Tipo de certificado</Label>
                  <select
                    id="credentialType"
                    value={credentialType}
                    onChange={(event) => setCredentialType(event.target.value as CredentialType)}
                    className="flex h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    {CREDENTIAL_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">Nombre del certificado</Label>
                  <Input
                    id="title"
                    placeholder="Ej: Certificado de Introducción a Solana"
                    value={title}
                    onChange={(event) => {
                      setTitle(event.target.value);
                      if (errors.title) setErrors((current) => ({ ...current, title: "" }));
                    }}
                    className={errors.title ? "border-red-500" : ""}
                  />
                  {errors.title && <p className="text-xs text-red-600">{errors.title}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="basicDescription">¿Qué logró la persona?</Label>
                  <Textarea
                    id="basicDescription"
                    rows={4}
                    placeholder="Ej: Completó el programa y desarrolló un proyecto funcional en Solana."
                    value={basicDescription}
                    onChange={(event) => {
                      setBasicDescription(event.target.value);
                      if (errors.basicDescription) setErrors((current) => ({ ...current, basicDescription: "" }));
                    }}
                    className={errors.basicDescription ? "border-red-500" : ""}
                  />
                  {errors.basicDescription && <p className="text-xs text-red-600">{errors.basicDescription}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="evidenceUrl">Enlace de soporte (opcional)</Label>
                  <Input
                    id="evidenceUrl"
                    placeholder="https://..."
                    value={evidenceUrl}
                    onChange={(event) => setEvidenceUrl(event.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Skills</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Ej: Solana, React, Diseño UX"
                      value={skillInput}
                      onChange={(event) => setSkillInput(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          addSkill();
                        }
                      }}
                    />
                    <Button type="button" variant="outline" size="icon" onClick={addSkill}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  {skills.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {skills.map((skill) => (
                        <span key={skill} className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs text-slate-700">
                          {skill}
                          <button type="button" onClick={() => setSkills((current) => current.filter((item) => item !== skill))}>
                            <X className="h-3 w-3 hover:text-red-500" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-[1.5rem] border border-blue-100 bg-blue-50/70 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">¿Quieres mejorar el texto?</p>
                      <p className="text-xs text-slate-500">La IA puede ayudarte a dejar una descripción más profesional.</p>
                    </div>
                    <Button type="button" onClick={handleGenerateAI} disabled={aiLoading}>
                      {aiLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generando...</> : <><Sparkles className="mr-2 h-4 w-4" />Mejorar con IA</>}
                    </Button>
                  </div>

                  {aiError && (
                    <div className="mt-3 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      {aiError}
                    </div>
                  )}

                  {aiContent && (
                    <div className="mt-4 space-y-4">
                      <div>
                        <p className="mb-1 text-[10px] uppercase tracking-widest text-slate-500">Descripción sugerida</p>
                        <Textarea
                          rows={3}
                          value={aiContent.professionalDescription}
                          onChange={(event) => setAiContent((current) => current ? { ...current, professionalDescription: event.target.value } : current)}
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary">Nivel: {aiContent.level}</Badge>
                        <Badge variant="outline">Categoría: {aiContent.category}</Badge>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {step === 3 && (
            <div className="space-y-4">
              {txState === "failed" && (
                <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  La emisión falló. Revisa los datos e inténtalo otra vez.
                </div>
              )}

              <Card>
                <CardHeader>
                  <CardTitle>Revisa antes de emitir</CardTitle>
                  <CardDescription>La wallet del emisor firmará el certificado para la wallet del receptor.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="mb-1 text-[10px] uppercase tracking-widest text-slate-500">Emisor</p>
                      <p className="font-semibold text-slate-900">{issuerName}</p>
                      <p className="text-xs text-slate-500">{ISSUER_TYPES.find((item) => item.value === issuerProfileType)?.label}</p>
                    </div>
                    <div>
                      <p className="mb-1 text-[10px] uppercase tracking-widest text-slate-500">Receptor</p>
                      <p className="font-semibold text-slate-900">{recipientName}</p>
                      <p className="text-xs font-mono text-slate-500">{recipientWallet}</p>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <p className="mb-1 text-[10px] uppercase tracking-widest text-slate-500">Certificado</p>
                    <p className="font-semibold text-slate-900">{title}</p>
                    <p className="text-xs text-slate-500">{CREDENTIAL_TYPES.find((item) => item.value === credentialType)?.label}</p>
                  </div>

                  <div>
                    <p className="mb-1 text-[10px] uppercase tracking-widest text-slate-500">Descripción</p>
                    <p className="text-sm leading-7 text-slate-600">{aiContent?.professionalDescription || basicDescription}</p>
                  </div>

                  {skills.length > 0 && (
                    <div>
                      <p className="mb-2 text-[10px] uppercase tracking-widest text-slate-500">Habilidades</p>
                      <div className="flex flex-wrap gap-2">
                        {skills.map((skill) => (
                          <Badge key={skill} variant="skill">{skill}</Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                    {isSelfIssued
                      ? "Como el certificado se está emitiendo a esta misma wallet, podrás verlo en tu propio passport conectado."
                      : "El receptor verá este certificado cuando abra el passport de la wallet que estás indicando."}
                  </div>

                  <Button type="button" variant="outline" className="w-full" onClick={handleGenerateHash} disabled={!!credentialHash}>
                    {credentialHash ? "Hash generado" : "Generar hash del certificado"}
                  </Button>

                  {credentialHash && (
                    <div className="rounded-2xl bg-slate-100 px-3 py-3 text-xs">
                      <p className="mb-1 text-slate-500">Hash del certificado</p>
                      <code className="break-all text-blue-700">{credentialHash}</code>
                    </div>
                  )}

                  <Button type="button" variant="secondary" className="w-full" onClick={handleIssue} disabled={!credentialHash || txState !== "idle"}>
                    <Send className="mr-2 h-4 w-4" />
                    Emitir certificado en Solana
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}

          <div className="flex items-center justify-between">
            <Button type="button" variant="outline" onClick={() => setStep((current) => current - 1)} disabled={step === 1}>
              <ChevronLeft className="mr-1 h-4 w-4" />
              Atrás
            </Button>
            {step < 3 ? (
              <Button type="button" onClick={handleNext}>
                Siguiente
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            ) : (
              <span className="text-xs text-slate-500">Paso 3 de 3</span>
            )}
          </div>
        </div>

        <div>
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Resumen rápido</CardTitle>
              <CardDescription>Lo esencial del flujo, sin perderse.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-slate-600">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-slate-500">1</p>
                <p className="mt-1 font-semibold text-slate-900">Define qué tipo de emisor eres</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-slate-500">2</p>
                <p className="mt-1 font-semibold text-slate-900">Indica a quién emitirás el certificado</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-slate-500">3</p>
                <p className="mt-1 font-semibold text-slate-900">Emite y comparte el passport del receptor</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
