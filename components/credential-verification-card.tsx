// ============================================
// Credora - CredentialVerificationCard Component
// Shows on-chain proof details
// ============================================

import { ExternalLink } from "lucide-react";
import { getExplorerUrl } from "@/lib/utils";
import type { CredentialStatus } from "@/types";

interface CredentialVerificationCardProps {
  status: CredentialStatus | "not_found";
  credentialHash?: string;
  transactionSignature?: string;
  credentialPda?: string;
  programId?: string;
}

export function CredentialVerificationCard({
  status,
  credentialHash,
  transactionSignature,
  credentialPda,
  programId,
}: CredentialVerificationCardProps) {
  const isValid = status === "valid";
  
  return (
    <div className="rounded-[2rem] bg-white p-8 shadow-sm">
      <h3 className="mb-6 text-xl font-bold text-slate-900">Verificación en blockchain</h3>

      <div className="space-y-4">
        {credentialHash && (
          <div className="rounded-2xl bg-slate-100 p-4">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
               Hash del certificado
             </p>
            <p className="break-all font-mono text-sm text-slate-700">
              {credentialHash}
            </p>
          </div>
        )}

        {/* Transaction Hash */}
        {transactionSignature && (
          <div className="rounded-2xl bg-slate-100 p-4">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Hash de la transacción
            </p>
            <p className="break-all font-mono text-sm text-slate-700">
              {transactionSignature}
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          {/* Block (Mocked for UI demo, but would come from on-chain) */}
          <div className="rounded-2xl bg-slate-100 p-4">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Red
            </p>
            <p className="font-mono text-sm text-slate-700">
              Solana Devnet
            </p>
          </div>

          {/* Status */}
          <div className="rounded-2xl bg-slate-100 p-4">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Estado
              </p>
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${isValid ? "bg-emerald-500" : "bg-red-500"}`} />
              <p className={`text-sm font-medium ${isValid ? "text-emerald-600" : "text-red-600"}`}>
                {isValid ? "Confirmado" : "Revocado / inválido"}
              </p>
            </div>
          </div>
        </div>

        {(credentialPda || programId) && (
          <div className="grid gap-4 sm:grid-cols-2">
            {credentialPda && (
              <div className="rounded-2xl bg-slate-100 p-4">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  PDA del certificado
                </p>
                <p className="break-all font-mono text-sm text-slate-700">{credentialPda}</p>
              </div>
            )}

            {programId && (
              <div className="rounded-2xl bg-slate-100 p-4">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  ID del programa
                </p>
                <p className="break-all font-mono text-sm text-slate-700">{programId}</p>
              </div>
            )}
          </div>
        )}

        {/* View Explorer Button */}
        {transactionSignature && (
          <a
            href={getExplorerUrl(transactionSignature, "tx")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-100 py-4 text-sm font-bold text-slate-900 transition-colors hover:bg-slate-200"
          >
            <ExternalLink className="h-4 w-4" />
            Ver en explorer
          </a>
        )}
      </div>
    </div>
  );
}
