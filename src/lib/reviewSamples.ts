/**
 * Clearly labelled example reviews for the Review Reply Studio. They are
 * fictional samples the owner can load to see how replies work — never real
 * customer data and never sent anywhere until the owner submits the form.
 * The text stays English because the reply is written for US clients.
 */
export interface ReviewSample {
  id: "happy" | "unhappy";
  rating: number;
  reviewerName: string;
  reviewText: string;
}

export const REVIEW_SAMPLES: ReviewSample[] = [
  {
    id: "happy",
    rating: 5,
    reviewerName: "Maria T.",
    reviewText:
      "I came in for a gel manicure before a wedding and my nail tech took her time — the shape is perfect and it's been two weeks with zero chips. The salon is clean and everyone is so kind. I'll be back for a pedicure next month!",
  },
  {
    id: "unhappy",
    rating: 2,
    reviewerName: "Sample client",
    reviewText:
      "The color on my dip manicure looked uneven and my appointment started 25 minutes late. The staff were polite, but I expected more care for the price.",
  },
];
