import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import {
  withSupabase,
  type SupabaseContext,
} from "jsr:@supabase/server@^1";

console.info("submit-donation function initialized");

const allowedPurposes = [
  "penerjemahan",
  "pendidikan",
  "pendukung",
  "kebutuhan-terbesar",
];

const allowedCommitments = [
  "bulanan",
  "tiga-bulan",
  "tahunan",
  "sekali-kirim",
];

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "application/pdf",
];

const maxFileSize = 5 * 1024 * 1024;

export default {
  fetch: withSupabase(
    { auth: ["publishable"] },
    async (req: Request, ctx: SupabaseContext) => {
      const supabaseAdmin = ctx.supabaseAdmin;
      if (req.method !== "POST") {
        return Response.json(
          { error: "Method not allowed." },
          { status: 405 }
        );
      }

      try {
        const contentType = req.headers.get("content-type") || "";

        const isMultipart =
          /^multipart\/form-data\s*;/i.test(contentType);

        const hasBoundary =
          /;\s*boundary=(?:"[^"]+"|[^;]+)/i.test(contentType);

        if (!isMultipart || !hasBoundary) {
          return Response.json(
            { error: "Format permintaan tidak valid." },
            { status: 415 }
          );
        }

        const contentLength = req.headers.get("content-length");

        if (contentLength !== null) {
          const requestSize = Number(contentLength);

          if (
            !Number.isSafeInteger(requestSize) ||
            requestSize <= 0 ||
            requestSize > 6 * 1024 * 1024
          ) {
            return Response.json(
              { error: "Ukuran permintaan terlalu besar atau tidak valid." },
              { status: 413 }
            );
          }
        }

        const formData = await req.formData();

        const getText = (name: string) => {
          const value = formData.get(name);
          return typeof value === "string" ? value.trim() : "";
        };

        const firstName = getText("firstName");
        const lastName = getText("lastName");
        const email = getText("email");
        const address = getText("address");
        const phone = getText("phone");
        const donationPurpose = getText("donationPurpose");
        const donationCommitment = getText("donationCommitment");
        const idempotencyKey = getText("idempotencyKey");

        if (!firstName || !email || !address || !phone) {
          return Response.json(
            { error: "Data wajib belum lengkap." },
            { status: 400 }
          );
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return Response.json(
            { error: "Format email tidak valid." },
            { status: 400 }
          );
        }

        if (!allowedPurposes.includes(donationPurpose)) {
          return Response.json(
            { error: "Tujuan donasi tidak valid." },
            { status: 400 }
          );
        }

        if (!allowedCommitments.includes(donationCommitment)) {
          return Response.json(
            { error: "Komitmen donasi tidak valid." },
            { status: 400 }
          );
        }

        const uuidPattern =
          /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

        if (!uuidPattern.test(idempotencyKey)) {
          return Response.json(
            { error: "Identitas permintaan tidak valid." },
            { status: 400 }
          );
        }

        const proof = formData.get("proofOfTransfer");

        if (!(proof instanceof File) || proof.size === 0) {
          return Response.json(
            { error: "Bukti transfer wajib diunggah." },
            { status: 400 }
          );
        }

        if (!allowedMimeTypes.includes(proof.type)) {
          return Response.json(
            { error: "Format bukti transfer tidak didukung." },
            { status: 400 }
          );
        }

        if (proof.size > maxFileSize) {
          return Response.json(
            { error: "Ukuran file maksimal 5 MB." },
            { status: 400 }
          );
        }

        const fileBuffer = new Uint8Array(
          await proof.slice(0, 16).arrayBuffer()
        );

        if (!validateFileSignature(proof, fileBuffer)) {
          return Response.json(
            { error: "Isi file tidak sesuai dengan format yang dinyatakan." },
            { status: 400 }
          );
        }

        // Periksa apakah permintaan pernah diproses
        const { data: existingSubmission, error: lookupError } =
          await supabaseAdmin
            .from("donation_submissions")
            .select("id, status")
            .eq("idempotency_key", idempotencyKey)
            .maybeSingle();

        if (lookupError) {
          console.error("Idempotency lookup error:", lookupError);

          return Response.json(
            { error: "Gagal memeriksa status permintaan." },
            { status: 500 }
          );
        }

        if (existingSubmission) {
          return Response.json(
            {
              success: false,
              error: "Permintaan ini sudah pernah diproses.",
              submissionId: existingSubmission.id,
            },
            { status: 409 }
          );
        }

        return Response.json({
          success: true,
          message: "Data donasi berhasil divalidasi.",
        });

      } catch (error) {
        console.error("Donation validation error:", error);

        return Response.json(
          { error: "Terjadi kesalahan saat memvalidasi data." },
          { status: 500 }
        );
      }
    }
  ),
};

function validateFileSignature(
  file: File,
  buffer: Uint8Array
): boolean {
  const bytes = buffer;

  // JPEG
  if (
    file.type === "image/jpeg" &&
    bytes[0] === 0xFF &&
    bytes[1] === 0xD8 &&
    bytes[2] === 0xFF
  ) {
    return true;
  }

  // PNG
  if (
    file.type === "image/png" &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4E &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0D &&
    bytes[5] === 0x0A &&
    bytes[6] === 0x1A &&
    bytes[7] === 0x0A
  ) {
    return true;
  }

  // WebP
  if (
    file.type === "image/webp" &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  ) {
    return true;
  }

  // HEIC dan HEIF
  if (
    ["image/heic", "image/heif"].includes(file.type) &&
    String.fromCharCode(...bytes.slice(4, 8)) === "ftyp"
  ) {
    const brand = String.fromCharCode(...bytes.slice(8, 12));

    return [
      "heic",
      "heix",
      "hevc",
      "hevx",
      "mif1",
      "msf1",
    ].includes(brand);
  }

  // PDF
  if (
    file.type === "application/pdf" &&
    String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-"
  ) {
    return true;
  }

  return false;
}