// Reconcile the two exact preparation archive entries with their reviewed gallery files.
(() => {
  const reviewed = [
    {
      accession: "JN1-F1",
      source: "JN1 lab additions/JN1-F1SP.JPG",
      original: "assets/originals/JN1-F1SP.JPG",
      thumb: "assets/thumbs/JN1-F1SP.jpg"
    },
    {
      accession: "JN1-F19",
      source: "JN1 lab additions/JN1-19SP.JPG",
      original: "assets/jn1-f19/preparation/JN1-19SP.JPG",
      thumb: "assets/jn1-f19/preparation/thumbs/jn1-f19-sp.webp",
      caption: "JN1-F19 collection and print preparation. A pale sheet bears a faint circular deposit and scattered fragments beside a foil label handwritten JN1 / F19."
    }
  ];
  for (const {accession, source, original, thumb, caption} of reviewed) {
    const entry = window.DRIVE_PHOTOS.find(photo => photo.specimen === accession
      && photo.source_relpath === source && photo.publication_status === "archive-only");
    if (!entry) continue;
    Object.assign(entry, {original, thumb, publication_status: "public-restored-2026-12-04"});
    if (caption) entry.caption = caption;
  }
})();
