type Config = {
  title: string;
  description: string;
  domain: string;
  lang: string;
  locale: string;
  favicon: string;
  author: {
    name: string;
    role: string;
    summary: string;
    sameAs: string[];
  };
  og: {
    image: string;
    imageAlt: string;
    tagline: string;
    imageType: string;
    imageWidth: string;
    imageHeight: string;
  };
};

export const siteConfig: Config = {
  title: "maxschellhorn",
  description:
    "Maximilian Schellhorn on AI agents and the systems around them",
  domain: "maxschellhorn.at",
  lang: "en",
  locale: "en_US",
  favicon: "/favicon.svg",
  author: {
    name: "Maximilian Schellhorn",
    role: "Principal Engineer at Parloa",
    summary:
      "Personal blog by Maximilian Schellhorn, Principal Engineer at Parloa. Writing about AI agents and the systems around them.",
    sameAs: [
      "https://github.com/maschnetwork",
      "https://linkedin.com/in/maxschell",
      "https://x.com/maschnetwork",
    ],
  },
  og: {
    image: "/og-default.png",
    imageAlt: "maxschellhorn: Clarity through writing, verified through building",
    // Subline of the default card only; the meta description stays `description`.
    tagline: "Clarity through writing, verified through building",
    imageType: "image/png",
    imageWidth: "1200",
    imageHeight: "630",
  },
};
