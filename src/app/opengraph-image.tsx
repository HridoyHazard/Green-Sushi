import { ImageResponse } from "next/og";

export const alt =
  "Green Sushi — sustainable sushi made to order, collection points across the UK";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#FCFAF4",
          color: "#12211B",
          padding: "64px 72px",
          position: "relative",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: "-120px",
            bottom: "-160px",
            width: "560px",
            height: "560px",
            borderRadius: "999px",
            background: "#173A2E",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: "50px",
            top: "50px",
            width: "230px",
            height: "230px",
            borderRadius: "999px",
            background: "#E4C46A",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#173A2E",
            fontSize: 82,
            fontWeight: 700,
          }}
        >
          緑
        </div>
        <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "62px",
                height: "62px",
                borderRadius: "999px",
                background: "#173A2E",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FCFAF4",
                fontSize: "30px",
              }}
            >
              GS
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 26, fontWeight: 700 }}>GREEN SUSHI</span>
              <span
                style={{
                  fontSize: 15,
                  letterSpacing: "4px",
                  color: "#2E5B46",
                  marginTop: "4px",
                }}
              >
                ACROSS THE UK
              </span>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: "auto",
              maxWidth: "760px",
            }}
          >
            <span
              style={{
                fontSize: 16,
                letterSpacing: "4px",
                color: "#2E5B46",
                fontWeight: 700,
                textTransform: "uppercase",
              }}
            >
              Plastic-free · Made to order
            </span>
            <div
              style={{
                display: "flex",
                fontSize: "78px",
                lineHeight: 0.98,
                fontWeight: 700,
                letterSpacing: "-3px",
                marginTop: "18px",
              }}
            >
              Sushi, with a lighter footprint.
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "24px",
                color: "#2E5B46",
                marginTop: "22px",
              }}
            >
              Fresh nigiri, maki and plant-based rolls · Delivery or collection
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
