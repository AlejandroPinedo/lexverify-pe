import LexVerify.Laws.Constitucion_1993

namespace LexVerify.Audits.Constitucion

open LexVerify.Laws.Constitucion_1993

-- ============================================================================
-- Invariantes Positivos de Seguridad (Constitución 1993, Arts. 113°, 132°–134°)
-- ============================================================================

/-- Bajo estado de sitio el Congreso no puede ser disuelto en ningún supuesto (Art. 134°). -/
theorem no_disolucion_en_estado_sitio (s : EstadoConstitucional)
    (hSitio : s.enEstadoDeSitio = true) :
    puedeDisolverCongresoArt134 s = false := by
  simp [puedeDisolverCongresoArt134, hSitio]

/-- Con solo una censura o cuestión de confianza negada no procede la disolución (Art. 134°). -/
theorem no_disolucion_con_una_censura (s : EstadoConstitucional)
    (hCens : s.gabinetesCensurados = 1) :
    puedeDisolverCongresoArt134 s = false := by
  simp [puedeDisolverCongresoArt134, hCens]

/-- En los años 1 a 4, tras 2 censuras y fuera de estado de sitio, procede la disolución. -/
theorem disolucion_habilitada_en_anio_4_tras_2_censuras :
    let s0 : EstadoConstitucional :=
      { anioMandato := 4
      , enEstadoDeSitio := false
      , gabinetesCensurados := 0
      , congresoDisuelto := false
      , presidenteVacado := false
      }
    puedeDisolverCongresoArt134 (aplicarCensura (aplicarCensura s0)) = true := by
  decide

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/-- Testigo concreto: Año 5 del mandato con 2 gabinetes censurados, sin estado de sitio. -/
def estadoAnio5DosCensuras : EstadoConstitucional :=
  { anioMandato := 5
  , enEstadoDeSitio := false
  , gabinetesCensurados := 2
  , congresoDisuelto := false
  , presidenteVacado := false
  }

/--
LEGAL-CVE-2026-0010: Asimetría constitucional de contrapesos en el último año (Art. 134°).
Durante el año 5, aun tras censurar a dos Consejos de Ministros, el Presidente pierde
la facultad de disolución del Congreso, mientras el Congreso conserva intactas sus
facultades de censura (66 votos, Art. 132°) y vacancia presidencial (87 votos, Art. 113°).
-/
theorem cve_constitucion_art134_asimetria_anio5 :
    puedeDisolverCongresoArt134 estadoAnio5DosCensuras = false ∧
    puedeCensurarGabineteArt132 estadoAnio5DosCensuras 66 = true ∧
    puedeVacarPresidenteArt113 estadoAnio5DosCensuras 87 = true := by
  decide

end LexVerify.Audits.Constitucion
