// ============================================
// Credora - SheerID Verification Service
// ============================================

/**
 * Interface for SheerID API response
 */
export interface SheerIdVerificationResponse {
  verificationId: string;
  currentStep: string;
  errorIds: string[];
  segment: string;
  subSegment: string | null;
  locale: string;
  country: string;
  // If the user is successfully verified, this will be true
  isSuccessful: boolean;
}

/**
 * Checks a user's verification status using SheerID API
 * 
 * @param email The institutional email to verify
 * @param organization The name of the organization/university
 * @param name The name of the applicant
 * @returns An object containing the verification result
 */
export async function verifyWithSheerID(data: {
  email: string;
  organizationName: string;
  firstName?: string;
  lastName?: string;
}): Promise<{ isVerified: boolean; verificationId?: string; error?: string }> {
  const sheerIdToken = process.env.SHEERID_API_TOKEN;

  // Si no hay token configurado, podemos hacer un "Mock" (simulación) para desarrollo
  if (!sheerIdToken) {
    console.warn("⚠️ No SHEERID_API_TOKEN found. Using development mock.");
    // Simulación: Si el email termina en .edu, aprobamos automáticamente.
    const isEdu = data.email.toLowerCase().endsWith(".edu") || data.email.toLowerCase().endsWith(".edu.ec");
    return {
      isVerified: isEdu,
      verificationId: `mock_${Math.random().toString(36).substring(7)}`,
      error: isEdu ? undefined : "Email institucional no válido para aprobación automática simulada.",
    };
  }

  try {
    // 1. Submit data to SheerID API (This requires a pre-configured SheerID program)
    // Replace YOUR_PROGRAM_ID with the actual program ID from your SheerID dashboard
    const programId = process.env.SHEERID_PROGRAM_ID;
    
    if (!programId) {
      throw new Error("Missing SHEERID_PROGRAM_ID environment variable.");
    }

    const response = await fetch(`https://services.sheerid.com/rest/v2/verification/program/${programId}/step/collectStudentPersonalInfo`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${sheerIdToken}`,
      },
      body: JSON.stringify({
        email: data.email,
        organization: {
          name: data.organizationName
        },
        firstName: data.firstName || "Applicant",
        lastName: data.lastName || "Credora",
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("SheerID API Error:", errorData);
      return { isVerified: false, error: "Fallo al comunicar con SheerID" };
    }

    const result = await response.json() as SheerIdVerificationResponse;

    return {
      isVerified: result.isSuccessful || false,
      verificationId: result.verificationId,
    };
  } catch (error) {
    console.error("SheerID verification error:", error);
    return { isVerified: false, error: "Error interno verificando con SheerID" };
  }
}
