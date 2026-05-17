declare namespace NodeJS {
  interface ProcessEnv {
    /** Pełny URL endpointu predykcji (np.prod: https://api.example.com/predict). Wymagane w produkcji. */
    PRICE_PREDICTION_API_URL?: string;
    /** Baza URL geokodera (domyślnie Nominatim OSM). Bez końcowego slasha. */
    GEOCODE_PROVIDER_URL?: string;
    /** User-Agent dla żądań do Nominatim — w prod. wymagany, identyfikuje aplikację (np. z adresem kontaktu). */
    GEOCODE_USER_AGENT?: string;
    /**
     * Gdy `true`, pomija ścisłą walidację env przy starcie żądania (np. obraz Dockera z env wstrzykniętym dopiero w runtime).
     * Używaj tylko świadomie.
     */
    SKIP_ENV_VALIDATION?: string;
  }
}
