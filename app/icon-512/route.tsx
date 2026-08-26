import { ImageResponse } from "next/og";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#2E5079",
        }}
      >
        <svg width="320" height="320" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 12.5L9 17.5L20 6.5"
            stroke="#EAF1F8"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    { width: 512, height: 512 }
  );
}
