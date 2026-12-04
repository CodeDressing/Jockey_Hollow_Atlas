// Relative profiles for teaching. Distances are model units, not specimen measurements.
export const attachments = {
  free_gills: ["Free", "A visible gap separates the full-length gill from the stipe."],
  adnexed: ["Adnexed", "Only a narrow band of the inner edge touches the stipe."],
  adnate: ["Adnate", "A broad band of the inner edge meets the stipe."],
  sinuate: ["Sinuate", "The lower edge curves smoothly inward before it meets the stipe."],
  emarginate: ["Emarginate", "A distinct notch interrupts the lower edge just before contact."],
  subdecurrent: ["Subdecurrent", "A short continuation of the gill descends the stipe."],
  decurrent: ["Decurrent", "The blade continues conspicuously down the stipe."],
  seceding: ["Seceding", "The same gill is attached early and pulls away as it matures."]
};
export function gillGap(type, early) {
  if (type === "free_gills") return .18;
  if (type === "seceding" && !early) return .13;
  return -.025; // Embed the inner surface slightly into the shaft to avoid a false gap.
}
export function gillDepth(type, t, depth, shortTier = 0) {
  const body = .88 + .17 * Math.sin(Math.PI*t) - .75 * t**4;
  if (shortTier) return depth * body * (.82 + .06 * shortTier);
  const tip = Math.max(0, 1-t/.27);
  switch (type) {
    case "adnexed": return depth * (body - .70*tip**2);
    case "free_gills": return depth * (body - .60*tip**2);
    case "sinuate": return depth * (body - .61*Math.exp(-(((t-.10)/.115)**2)));
    case "ambiguous_notch": return depth * (body - .68*Math.exp(-(((t-.087)/.074)**2)));
    case "emarginate": return depth * (body - .73*Math.max(0,1-Math.abs(t-.083)/.075));
    case "subdecurrent": return depth * body + .13*tip**3;
    case "decurrent": return depth * body + .43*Math.max(0,1-t/.50)**2;
    default: return depth * body;
  }
}
