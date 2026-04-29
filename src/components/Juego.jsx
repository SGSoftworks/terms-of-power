import { useEffect, useState, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { User, Shield, Skull, TerminalSquare, ShieldAlert } from 'lucide-react';
import PlatformerTrivia from './PlatformerTrivia';

const categoriasMap = {
  'LEGAL': 'Letra Chica y Términos de Servicio',
  'PRIVACIDAD': 'Letra Chica y Términos de Servicio',
  'DERECHO DIGITAL': 'Letra Chica y Términos de Servicio',
  'CICLO DE SOFTWARE': 'Letra Chica y Términos de Servicio',
  'RGPD / LEYES': 'Letra Chica y Términos de Servicio',
  
  'INGENIERÍA': 'Rastreo y Vigilancia Técnica',
  'TELECOMUNICACIONES': 'Rastreo y Vigilancia Técnica',
  'SISTEMAS': 'Rastreo y Vigilancia Técnica',
  'SEGURIDAD': 'Rastreo y Vigilancia Técnica',
  'CIBERSEGURIDAD': 'Rastreo y Vigilancia Técnica',
  
  'BIG DATA': 'Economía de Datos y Manipulación',
  'ECONOMÍA DE DATOS': 'Economía de Datos y Manipulación',
  'PSICOLOGÍA DIGITAL': 'Economía de Datos y Manipulación',
  'MODELOS DE NEGOCIO': 'Economía de Datos y Manipulación',
  'CASOS REALES': 'Economía de Datos y Manipulación',
  'ACTIVOS DIGITALES': 'Economía de Datos y Manipulación',
  
  'ALGORITMOS': 'Control Social y Algoritmos',
  'ÉTICA': 'Control Social y Algoritmos',
  'POLÍTICA DIGITAL': 'Control Social y Algoritmos',
  'CONCLUSIÓN': 'Control Social y Algoritmos',
};

const mensajesVulnerabilidad = {
  'Letra Chica y Términos de Servicio': "Tiendes a ignorar la letra pequeña. Según el documental, aceptar contratos larguísimos sin leer equivale a ceder legalmente tus derechos fundamentales a las corporaciones.",
  'Rastreo y Vigilancia Técnica': "Desconoces el rastro invisible que dejas. Aunque desactives el GPS, las tecnologías de metadatos, triangulación y 'shadow profiling' siguen registrando cada uno de tus movimientos.",
  'Economía de Datos y Manipulación': "Corres el riesgo de ignorar cómo tu identidad es monetizada. Recuerda: 'Si no pagas por el producto, tú eres el producto'. Tu información se usa para predecir tus acciones y decisiones de compra.",
  'Control Social y Algoritmos': "Subestimas el riesgo sistémico de los algoritmos. Tal y como advierten los expertos en el documental, tus datos procesados por IA pueden ser usados como herramientas de exclusión, vigilancia preventiva y control social."
};

const TerminosCondiciones = ({ onAccept, onReject }) => (
  <div className="max-w-3xl mx-auto mt-10 p-4 md:p-8 bg-[#010409] border border-[#1f2937] rounded-xl shadow-[0_0_30px_rgba(0,0,0,0.8)] relative overflow-hidden">
    <div className="absolute top-0 left-0 w-full h-1 bg-red-500"></div>
    <h2 className="text-2xl md:text-3xl font-black text-white mb-2 uppercase tracking-widest text-center">Términos y Condiciones de Uso</h2>
    <p className="text-xs text-red-500/80 text-center mb-6 font-mono font-bold tracking-tight">Por favor, lea detalladamente o simule que lo hace. No tiene otra opción legalmente válida.</p>
    
    <div className="bg-[#0d1117] border-2 border-[#1f2937] p-6 h-64 overflow-y-auto text-[10px] md:text-xs text-gray-500 font-mono space-y-4 mb-8 custom-scrollbar rounded-lg shadow-inner">
      <p><strong>1. RECOPILACIÓN DE DATOS MÁXIMA:</strong> Al participar, otorga a "Terms of Power LLC" licencia para archivar, vender y monetizar metadatos, huellas digitales y análisis de teclado asociados a su sesión, sin expectativa de privacidad.</p>
      <p><strong>2. VIGILANCIA CONTINUA:</strong> Acepta explícitamente ser monitoreado mediante cookies de terceros y zero-pixel trackers corporativos. Crearemos perfiles psicométricos predictivos de su personalidad (Shadow Profiling) basados en sus latencias de salto y movimiento en el entorno de simulación 2D.</p>
      <p><strong>3. RENUNCIA A DEMANDAS:</strong> Renuncia a su derecho fundamental de participar en demandas colectivas, incluso en el caso de negligencia grave en los servidores de la empresa comercializadora.</p>
      <p><strong>4. CESIÓN BIOMÉTRICA:</strong> Los patrones de pulsación rítmica del teclado físico al presionar las flechas se consideran de nuestra propiedad intelectual con el fin de alimentar sistemas de "Predictive Policing" externos controlados por algoritmos gubernamentales centralizados.</p>
      <p><strong>5. CAMBIOS UNILATERALES:</strong> Nos reservamos el derecho de modificar estos términos de manera retroactiva. El simple hecho de existir en nuestra base de datos constituye su aceptación irrenunciable.</p>
      <p><strong>6. AVISO SOBRE RECHAZO:</strong> El documental es claro. Rechazar términos de una herramienta monopólica equivale a un suicidio digital. Si usted presiona Rechazar, su cuenta será insertada de todos modos, pero será flaggeada en el sistema perdiendo instantáneamente valor socio-económico (se le descontarán 50 puntos desde el inicio).</p>
    </div>

    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
      <button 
        type="button"
        className="w-full sm:w-auto px-6 py-3 bg-red-900/10 border-2 border-red-900/50 text-red-500 rounded font-bold hover:bg-red-900/40 hover:text-red-300 hover:border-red-500 transition-all text-xs text-center uppercase tracking-widest"
        onClick={onReject}
      >
        Rechazar (Y perder 50 Puntos)
      </button>
      <button 
        type="button"
        onClick={onAccept}
        className="w-full sm:w-auto px-10 py-3 bg-[#4f46e5] hover:bg-[#3f38c2] text-white rounded font-black border border-indigo-300 shadow-[0_0_20px_rgba(79,70,229,0.5)] active:scale-95 transition-all uppercase tracking-widest text-sm"
      >
        ACEPTAR A CIEGAS Y CONTINUAR
      </button>
    </div>
  </div>
);

export default function Juego() {
  const [appState, setAppState] = useState('REGISTRO'); // 'REGISTRO', 'TERMINOS', 'JUGANDO', 'GAMEOVER'
  
  const [jugadores, setJugadores] = useState([]);
  const [todasLasPreguntas, setTodasLasPreguntas] = useState([]);
  const [preguntasRestantes, setPreguntasRestantes] = useState([]);
  const [erroresAreas, setErroresAreas] = useState({
    'Letra Chica y Términos de Servicio': 0,
    'Rastreo y Vigilancia Técnica': 0,
    'Economía de Datos y Manipulación': 0,
    'Control Social y Algoritmos': 0
  });
  
  const [pregunta, setPregunta] = useState(null);
  const [usuarioActual, setUsuarioActual] = useState(null);
  const [nombreInput, setNombreInput] = useState('');
  const [cargando, setCargando] = useState(false);

  // --- 1. CARGA DE DATOS ---
  const fetchJugadores = async () => {
    // Optimización: Solo traer el top 15 y columnas necesarias para un inicio rápido
    const { data } = await supabase
      .from('perfiles')
      .select('id, username, puntos, privacidad_perdida')
      .order('puntos', { ascending: false })
      .limit(15);
    if (data) setJugadores(data);
  };

  const barajarPreguntas = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const fetchDatosIniciales = async () => {
    // Optimización: Descargar solo los campos necesarios de las preguntas
    const { data: preguntasData, error } = await supabase.from('preguntas').select('id, pregunta, opciones, correcta, bloque');
    if (error) {
      console.error("Error cargando preguntas:", error.message);
    } else if (preguntasData && preguntasData.length > 0) {
      setTodasLasPreguntas(preguntasData);
      const mezcladas = barajarPreguntas(preguntasData);
      setPregunta(mezcladas[0]);
      setPreguntasRestantes(mezcladas.slice(1));
    }
    fetchJugadores();
  };

  const ingresarAlJuego = async (e) => {
    e.preventDefault();
    if (!nombreInput.trim()) return;
    
    setCargando(true);
    const { data, error } = await supabase
      .from('perfiles')
      .insert([{ username: nombreInput, puntos: 0, privacidad_perdida: 0 }])
      .select()
      .maybeSingle();

    if (!error && data) {
      setUsuarioActual(data);
      setNombreInput('');
      setAppState('TERMINOS');
    } else {
      alert("Error de conexión. Revisa los permisos RLS en Supabase.");
      console.error(error);
    }
    setCargando(false);
  };

  // Penalización por hacerse el listo y rechazar cookies/terminos
  const handleRejectTerms = async () => {
    alert("Como explica el documental, tratar de evitar el rastreo corporativo y rechazar suele ser un callejón sin salida. Serás penalizado en el sistema con -50 puntos base por 'rebelde' antes de iniciar.");
    const currentPuntos = usuarioActual.puntos || 0;
    const { error } = await supabase.from('perfiles').update({ puntos: currentPuntos - 50 }).eq('id', usuarioActual.id);
    
    if (!error) {
      setUsuarioActual(prev => ({ ...prev, puntos: prev.puntos - 50 }));
    }
    setAppState('JUGANDO');
  };

  // --- 3. TIEMPO REAL ---
  useEffect(() => {
    fetchDatosIniciales();
    const canal = supabase
      .channel('sala-global')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'perfiles' }, () => fetchJugadores())
      .subscribe();
    return () => { supabase.removeChannel(canal); };
  }, []);

  // --- 4. LÓGICA DE TRIVIA Y EVENTOS PLATAFORMAS ---
  const responder = async (isCorrect, powerupType) => {
    if (!usuarioActual || appState === 'GAMEOVER') return;

    // Procesar evento si es powerup en lugar de una respuesta normal
    if (powerupType) {
       if (powerupType === 'good') {
         await supabase.rpc('incrementar_puntos', { row_id: usuarioActual.id, cantidad: 20 });
         setUsuarioActual(p => ({ ...p, puntos: (p.puntos || 0) + 20 }));
         // No cambiamos pregunta, sumamos puntos y seguimos
       } else if (powerupType === 'bad') {
         const nuevaPriv = (usuarioActual.privacidad_perdida || 0) + 15;
         await supabase.from('perfiles').update({ privacidad_perdida: nuevaPriv }).eq('id', usuarioActual.id);
         setUsuarioActual(p => ({ ...p, privacidad_perdida: nuevaPriv }));
       }
       return; // Powerup no consume pregunta.
    }

    // Lógica normal de responder pregunta
    if (!pregunta) return;

    if (isCorrect) {
      await supabase.rpc('incrementar_puntos', { row_id: usuarioActual.id, cantidad: 10 });
      setUsuarioActual(prev => ({ ...prev, puntos: (prev.puntos || 0) + 10 }));
    } else {
      const nuevaPriv = (usuarioActual.privacidad_perdida || 0) + 10;
      await supabase.from('perfiles').update({ privacidad_perdida: nuevaPriv }).eq('id', usuarioActual.id);
      setUsuarioActual(p => ({ ...p, privacidad_perdida: nuevaPriv }));
        
      const area = categoriasMap[pregunta.bloque] || 'Letra Chica y Términos de Servicio';
      setErroresAreas(prev => ({ ...prev, [area]: prev[area] + 1 }));
    }

    if (preguntasRestantes.length > 0) {
      setPregunta(preguntasRestantes[0]);
      setPreguntasRestantes(preguntasRestantes.slice(1));
    } else {
      setAppState('GAMEOVER');
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#f9fafb] font-sans overflow-x-hidden">
      <header className="bg-[#010409] border-b border-[#1f2937] px-4 md:px-8 py-3 md:py-4 flex flex-col md:flex-row items-center justify-between shadow-lg gap-2 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <TerminalSquare size={24} className="text-[#4f46e5]" />
          <h1 className="text-xl md:text-2xl font-black tracking-tighter italic">TERMS OF <span className="font-light text-gray-400 not-italic border-b-2 border-cyan-500 pb-1">POWER</span></h1>
        </div>
        <div className="text-[10px] md:text-xs font-mono text-cyan-500 bg-[#0d1117] px-3 py-1.5 rounded-full border border-cyan-900 shadow-[inset_0_0_10px_rgba(0,0,0,0.5)] flex items-center gap-2">
          SESSION_ID <span className="text-white font-bold">{usuarioActual ? usuarioActual.id.slice(0,8) : 'DISCONNECTED'}</span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-6 w-full">
        {appState === 'REGISTRO' && (
          <div className="max-w-md mx-auto mt-20 p-8 md:p-10 bg-[#010409] border border-[#1f2937] rounded-xl shadow-2xl animate-in fade-in slide-in-from-bottom-5">
            <form onSubmit={ingresarAlJuego} className="space-y-6">
              <div className="flex justify-center mb-6">
                 <div className="p-4 bg-[#161b22] rounded-full border border-[#30363d] shadow-inner">
                   <User size={40} className="text-cyan-500" />
                 </div>
              </div>
              <h2 className="text-xl font-bold text-center border-b border-[#1f2937] pb-4 tracking-wide uppercase">Registro Digital</h2>
              <p className="text-[11px] text-gray-500 italic text-center font-mono leading-relaxed">Inicializando protocolo "Términos y Condiciones".<br/>Prepare sus datos personales.</p>
              <div className="space-y-2">
                <input 
                  type="text" 
                  className="w-full bg-[#0d1117] border border-[#30363d] p-4 rounded text-center focus:border-cyan-500 focus:shadow-[0_0_15px_rgba(6,182,212,0.3)] outline-none transition-all text-white font-mono placeholder:text-gray-700 text-lg uppercase"
                  value={nombreInput}
                  onChange={(e) => setNombreInput(e.target.value)}
                  placeholder="ID_SUJETO"
                />
              </div>
              <button 
                type="submit" 
                disabled={cargando}
                className="w-full bg-[#4f46e5] hover:bg-[#3f38c2] py-4 rounded font-black shadow-[0_0_20px_rgba(79,70,229,0.3)] active:scale-95 transition-all tracking-widest text-sm border-t border-indigo-400"
              >
                {cargando ? 'CONECTANDO AL SERVIDOR...' : 'INICIALIZAR'}
              </button>
            </form>
          </div>
        )}

        {appState === 'TERMINOS' && (
          <TerminosCondiciones onAccept={() => setAppState('JUGANDO')} onReject={handleRejectTerms} />
        )}

        {(appState === 'JUGANDO' || appState === 'GAMEOVER') && (
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 xl:gap-8 mt-2 md:mt-6">
            {/* Sidebar Re-diseñada */}
            <aside className="xl:col-span-1 bg-[#010409] border border-[#30363d] rounded-xl p-5 shadow-2xl h-fit max-h-[85vh] overflow-y-auto custom-scrollbar sticky top-[80px]">
              <div className="flex items-center gap-2 mb-6 border-b border-gray-800 pb-3">
                <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></div>
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Sujetos Online</h3>
              </div>
              
              <div className="space-y-4">
                {jugadores.map((j) => (
                  <div key={j.id} className="text-sm bg-[#0d1117] p-4 rounded-lg border border-[#1f2937] shadow-inner relative overflow-hidden group hover:border-[#30363d] transition-colors">
                    {j.id === usuarioActual?.id && <div className="absolute top-0 left-0 w-1.5 h-full bg-[#4f46e5] shadow-[0_0_10px_#4f46e5]"></div>}
                    
                    <div className="flex justify-between items-center mb-3 pl-2">
                      <span className={`truncate w-[65%] font-mono text-[11px] ${j.id === usuarioActual?.id ? 'text-white font-bold' : 'text-gray-400'}`}>
                        {j.id === usuarioActual?.id ? "[TU]: " : ""}{j.username}
                      </span>
                      <span className="text-white font-black bg-[#161b22] border-b border-gray-700 px-2 py-1 rounded text-xs shadow-inner">
                        {j.puntos} <span className="text-[9px] text-gray-500">PTS</span>
                      </span>
                    </div>
                    
                    <div className="w-full bg-[#010409] h-2 rounded-full overflow-hidden ml-2 border border-[#30363d] w-[95%]">
                      <div className="h-full bg-red-500 transition-all duration-700 bg-[length:10px_10px]" 
                           style={{ 
                             width: `${Math.min(j.privacidad_perdida, 100)}%`,
                             backgroundImage: 'linear-gradient(45deg, rgba(255,255,255,.15) 25%, transparent 25%, transparent 50%, rgba(255,255,255,.15) 50%, rgba(255,255,255,.15) 75%, transparent 75%, transparent)'
                           }}>
                      </div>
                    </div>
                    <div className="flex justify-between items-center ml-2 mt-1.5 w-[95%]">
                      <div className="text-[8px] text-gray-500 uppercase font-black tracking-widest">Brecha Datos</div>
                      <div className="text-[10px] text-red-500 font-mono font-bold animate-pulse">{j.privacidad_perdida}%</div>
                    </div>
                  </div>
                ))}
              </div>
            </aside>

            {/* Area de Juego / Game Over */}
            <section className="xl:col-span-3 flex flex-col items-center">
              {appState === 'GAMEOVER' ? (
                <div className="bg-[#010409] border border-[#30363d] rounded-2xl overflow-hidden shadow-2xl p-6 md:p-12 text-center w-full max-w-4xl mx-auto mt-10">
                  <Skull size={48} className="text-red-500 mx-auto mb-6 drop-shadow-[0_0_20px_rgba(239,68,68,0.6)] animate-bounce" />
                  <h2 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-[#4f46e5] to-cyan-500 mb-4 tracking-tighter uppercase">Simulación Finalizada</h2>
                  <p className="text-gray-400 mb-10 text-xs md:text-sm font-mono bg-[#0d1117] inline-block px-6 py-2 border border-[#1f2937] rounded-full shadow-inner">Has sobrevivido a las {todasLasPreguntas.length} etapas.</p>
                  
                  {(() => {
                    const stats = jugadores.find(j => j.id === usuarioActual.id) || usuarioActual;
                    
                    let maxArea = 'Letra Chica y Términos de Servicio';
                    let maxErrores = -1;
                    Object.entries(erroresAreas).forEach(([area, errores]) => {
                      if (errores > maxErrores) { maxArea = area; maxErrores = errores; }
                    });

                    const mensajeEspecial = maxErrores === 0 
                      ? "¡Excelente! Lograste evadir el rastreo masivo. Tu comportamiento no genera valor a los data brokers."
                      : mensajesVulnerabilidad[maxArea];

                    return (
                      <div className="space-y-6 md:space-y-8 w-full max-w-3xl mx-auto">
                        <div className="grid grid-cols-2 gap-4 md:gap-8">
                          <div className="bg-[#0d1117] border border-[#1f2937] border-t-4 border-t-[#4f46e5] p-6 text-center rounded-lg relative group">
                            <div className="text-[10px] md:text-xs text-gray-500 mb-2 uppercase tracking-widest font-black">Score Puntuación</div>
                            <div className="text-3xl md:text-5xl font-black text-white font-mono">{stats.puntos}</div>
                          </div>
                          <div className="bg-[#0d1117] border border-[#1f2937] border-t-4 border-t-red-600 p-6 text-center rounded-lg relative group">
                            <div className="text-[10px] md:text-xs text-gray-500 mb-2 uppercase tracking-widest font-black">Privacidad Comprometida</div>
                            <div className="text-3xl md:text-5xl font-black text-red-500 font-mono">{Math.min(stats.privacidad_perdida, 100)}<span className="text-xl">%</span></div>
                          </div>
                        </div>
                        
                        <div className="bg-[#161b22] border border-[#1f2937] p-8 rounded-xl mt-8 text-left relative overflow-hidden text-center sm:text-left transition-all hover:bg-[#1a2129]">
                          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500 opacity-5 rounded-bl-[100px]"></div>
                          <h3 className="text-[10px] sm:text-xs font-black text-red-400 uppercase tracking-widest mb-4 inline-flex items-center gap-2">
                             <ShieldAlert size={14} /> Reporte Analítico Sensible
                          </h3>
                          {maxErrores > 0 && <h4 className="text-xl sm:text-2xl text-white font-black mb-3">{maxArea}</h4>}
                          <p className="text-gray-400 font-mono text-xs md:text-sm leading-relaxed border-l-2 border-red-500/50 pl-4 py-1 italic">
                            "{mensajeEspecial}"
                          </p>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : pregunta ? (
                <PlatformerTrivia 
                  pregunta={pregunta}
                  opciones={pregunta.opciones}
                  onResponder={responder}
                  avanceStr={`PROGRESS: ${todasLasPreguntas.length - preguntasRestantes.length} / ${todasLasPreguntas.length}`}
                />
              ) : (
                <div className="p-20 text-cyan-500 font-mono animate-pulse w-full text-center mt-20">
                   Inicializando entorno motor 2D...
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}