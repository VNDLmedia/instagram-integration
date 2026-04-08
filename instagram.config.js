/**
 * Instagram Integration — Konfiguration
 *
 * Diese Datei steuert wie Instagram-Posts auf der Website
 * angezeigt und kategorisiert werden.
 *
 * Anleitung:
 * 1. Styles und Artists hier definieren
 * 2. Auf Instagram Posts mit den entsprechenden Hashtags versehen
 *    z.B. "#blackwork #marcus" für Style + Künstler
 * 3. Die API parsed die Hashtags automatisch und liefert
 *    styleName und artistName für die Website
 */

const instagramConfig = {

  // ── Nur vollständig kategorisierte Bilder anzeigen ──
  // true  = Bilder ohne Style UND Artist Hashtag werden ausgeblendet
  // false = Alle Bilder werden angezeigt, auch ohne Hashtags
  requireFullTags: false,

  // ── Carousel Posts aufklappen ──
  // true  = Jedes Bild aus einem Multi-Post wird einzeln angezeigt
  // false = Nur das erste Bild eines Multi-Posts wird angezeigt
  expandCarousels: true,

  // ── Cache / Aktualisierungsintervall ──
  // Wie oft die Instagram API neu abgefragt wird (in Sekunden)
  // 0       = Kein Cache, immer live (Achtung: API Rate Limits)
  // 3600    = Stündlich (empfohlen für Produktion)
  // 86400   = Täglich
  revalidateSeconds: 3600,

  // ── Style Hashtags ──
  // Key   = Hashtag auf Instagram (ohne #, lowercase)
  // Value = Anzeigename auf der Website
  styles: {
    // Beispiele:
    // blackwork: 'Blackwork',
    // realism:   'Realism',
  },

  // ── Artist Hashtags ──
  // Key   = Hashtag auf Instagram (ohne #, lowercase)
  // Value = Anzeigename auf der Website
  artists: {
    // Beispiele:
    // marcus: 'Marcus Shade',
    // yuki:   'Yuki Venom',
  },

  // ── Maximale Anzahl Posts ──
  limit: 30,
};

module.exports = instagramConfig;
