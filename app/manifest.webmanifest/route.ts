export function GET() {
  return new Response(
    JSON.stringify({
      name: "Habit House",
      short_name: "Habit House",
      start_url: "/dashboard",
      display: "standalone",
      background_color: "#f5f1e7",
      theme_color: "#f5f1e7",
      icons: []
    }),
    {
      headers: {
        "Content-Type": "application/manifest+json"
      }
    }
  );
}
