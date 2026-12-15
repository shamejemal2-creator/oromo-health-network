import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const chapaKey = Deno.env.get("CHAPA_SECRET_KEY");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!chapaKey || !supabaseUrl || !serviceKey) {
    return json({ error: "Payment service is not configured." }, 500);
  }

  const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

  try {
    const body = await req.json();
    const action = body?.action;

    if (action === "initialize") {
      const donorName = String(body.name || "").trim().replace(/\s+/g, " ");
      const donorEmail = String(body.email || "").trim().toLowerCase();
      const amountEtb = Number(body.amount);

      if (donorName.length < 2 || donorName.length > 100) return json({ error: "Maqaa sirrii galchi." }, 400);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail) || donorEmail.length > 254) {
        return json({ error: "Email sirrii galchi." }, 400);
      }
      if (!Number.isFinite(amountEtb) || !Number.isInteger(amountEtb) || amountEtb < 1 || amountEtb > 1000000) {
        return json({ error: "Donation amount must be a whole ETB amount between 1 and 1,000,000." }, 400);
      }

      const merchantReference = "OH" + crypto.randomUUID().replaceAll("-", "").slice(0, 18);
      const nameParts = donorName.split(" ");
      const firstName = (nameParts.shift() || "Oromo").slice(0, 35);
      const lastName = (nameParts.join(" ") || "Health Supporter").slice(0, 35);

      const { error: insertError } = await db.from("donations").insert({
        merchant_reference: merchantReference,
        donor_name: donorName,
        donor_email: donorEmail,
        amount_etb: amountEtb,
        currency: "ETB",
        status: "pending",
      });
      if (insertError) throw insertError;

      // Chapa's documented transaction initialization API uses ETB units,
      // tx_ref, and separate first_name/last_name/email fields.
      const chapaResponse = await fetch("https://api.chapa.co/v1/transaction/initialize", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${chapaKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: String(amountEtb),
          currency: "ETB",
          email: donorEmail,
          first_name: firstName,
          last_name: lastName,
          tx_ref: merchantReference,
          return_url: `https://oromohealthwebsitevercel.vercel.app/donation.html?reference=${merchantReference}`,
          customization: {
            title: "Oromo Health",
            description: "Community health education donation",
          },
          meta: { payment_reason: "Oromo Health community donation" },
        }),
      });

      const chapaData = await chapaResponse.json().catch(() => ({}));
      const checkoutUrl = chapaData?.data?.checkout_url;
      if (!chapaResponse.ok || chapaData?.status !== "success" ||
          typeof checkoutUrl !== "string" || !checkoutUrl.startsWith("https://")) {
        console.error("Chapa initialize failed:", chapaResponse.status, chapaData);
        await db.from("donations").update({ status: "failed" }).eq("merchant_reference", merchantReference);
        return json({ error: chapaData?.message || "Chapa could not initialize this payment." }, 502);
      }

      const { error: updateError } = await db.from("donations")
        .update({ chapa_checkout_url: checkoutUrl })
        .eq("merchant_reference", merchantReference);
      if (updateError) throw updateError;

      return json({ checkout_url: checkoutUrl });
    }

    if (action === "verify") {
      const reference = String(body.reference || "");
      if (!/^OH[a-f0-9]{18}$/.test(reference)) return json({ error: "Invalid donation reference." }, 400);

      const { data: donation, error: lookupError } = await db.from("donations")
        .select("merchant_reference,amount_etb,currency,status")
        .eq("merchant_reference", reference)
        .maybeSingle();
      if (lookupError) throw lookupError;
      if (!donation) return json({ error: "Donation record not found." }, 404);
      if (donation.status === "paid") return json({ status: "paid" });

      const verifyResponse = await fetch(
        `https://api.chapa.co/v1/transaction/verify/${encodeURIComponent(reference)}`,
        { headers: { "Authorization": `Bearer ${chapaKey}` } },
      );
      const verifyPayload = await verifyResponse.json().catch(() => ({}));
      const payment = verifyPayload?.data;

      const verified = verifyResponse.ok &&
        verifyPayload?.status === "success" &&
        String(payment?.status || "").toLowerCase() === "success" &&
        Number(payment?.amount) === Number(donation.amount_etb) &&
        payment?.currency === donation.currency &&
        payment?.tx_ref === reference;

      if (verified) {
        const { error: updateError } = await db.from("donations").update({
          status: "paid",
          chapa_reference: payment.reference || null,
          payment_method: payment.method || null,
          paid_at: new Date().toISOString(),
        }).eq("merchant_reference", reference);
        if (updateError) throw updateError;
        return json({ status: "paid" });
      }

      if (["failed", "cancelled", "blocked"].includes(String(payment?.status || "").toLowerCase())) {
        await db.from("donations").update({ status: "failed" }).eq("merchant_reference", reference);
        return json({ status: "failed" });
      }

      return json({ status: "pending" });
    }

    return json({ error: "Unknown action." }, 400);
  } catch (error) {
    console.error("Donation function error:", error);
    return json({ error: "Unable to process the donation request." }, 500);
  }
});
