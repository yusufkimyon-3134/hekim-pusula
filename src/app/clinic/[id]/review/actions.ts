"use server";

import { after } from "next/server";
import { notifyNewReview } from "@/lib/email/admin-notifications";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ReviewRepository } from "@/lib/repositories/review-repository";
import { reviewSchema } from "@/lib/validations/review";

export async function submitReview(formData: FormData) {
  const clinicId = formData.get("clinicId")?.toString() ?? "";

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    redirect(`/login?redirectTo=${encodeURIComponent(`/clinic/${clinicId}/review`)}`);
  }

  const parsed = reviewSchema.safeParse({
    clinicId,
    monthlyShifts: formData.get("monthlyShifts"),
    dailyPatients: formData.get("dailyPatients"),
    servicePatients: formData.get("servicePatients"),
    wouldChooseAgain: formData.get("wouldChooseAgain"),
    comment: formData.get("comment") || undefined,
    incentiveScore: formData.get("incentiveScore"),
    colleagueScore: formData.get("colleagueScore"),
    managementScore: formData.get("managementScore"),
    cityScore: formData.get("cityScore"),
    educationScore: formData.get("educationScore"),
    academicScore: formData.get("academicScore"),
    showNickname: formData.get("showNickname"),
  });

  if (!parsed.success) {
    redirect(
      `/clinic/${clinicId}/review?error=${encodeURIComponent(parsed.error.issues[0].message)}`
    );
  }

  const reviewRepository = new ReviewRepository(supabase);

  let reviewId: string;
  try {
    reviewId = await reviewRepository.create(parsed.data);
  } catch (e) {
    const errorMessage = e instanceof Error ? e.message : "Bilinmeyen hata";
    redirect(`/clinic/${clinicId}/review?error=${encodeURIComponent(errorMessage)}`);
  }

  after(() => notifyNewReview(reviewId, clinicId));
  redirect(`/clinic/${clinicId}?shared=created`);
}
