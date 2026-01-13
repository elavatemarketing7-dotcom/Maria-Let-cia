
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { AppState, UserAnswers } from './types';
import { EXPERT, QUIZ_QUESTIONS, GALLERY_RESULTS, GALLERY_HEART, TESTIMONIALS } from './constants';
import { ChevronRight, Instagram, MapPin, MessageCircle, CheckCircle2, Star, ShieldCheck, Heart, ArrowRight } from 'lucide-react';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<AppState>(AppState.WELCOME);
  const [quizIdx, setQuizIdx] = useState(0);
  const [answers, setAnswers] = useState<UserAnswers>({});
  const [loadingProgress, setLoadingProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleStartQuiz = () => setCurrentStep(AppState.QUIZ);
  const handleGoDirectToSite = () => setCurrentStep(AppState.SITE);

  const handleAnswer = (answer: string) => {
    const newAnswers = { ...answers, [QUIZ_QUESTIONS[quizIdx].id]: answer };
    setAnswers(newAnswers);
    
    if (quizIdx < QUIZ_QUESTIONS.length - 1) {
      setQuizIdx(quizIdx + 1);
    } else {
      setCurrentStep(AppState.ANALYZING);
    }
  };

  useEffect(() => {
    if (currentStep === AppState.ANALYZING) {
      const interval = setInterval(() => {
        setLoadingProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(() => setCurrentStep(AppState.RESULT), 500);
            return 100;
          }
          return prev + 2;
        });
      }, 30);
      return () => clearInterval(interval);
    }
  }, [currentStep]);

  // Garantir que o vídeo reproduza automaticamente
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(error => {
        console.log("Autoplay bloqueado pelo navegador, tentando novamente após interação.", error);
      });
    }
  }, [currentStep]);

  const generateWhatsAppUrl = (includeAnswers = false) => {
    if (includeAnswers) {
      let text = "Olá Dra. Maria Letícia! Acabei de fazer minha avaliação no site.\n\n";
      QUIZ_QUESTIONS.forEach(q => {
        text += `*${q.question}*\nR: ${answers[q.id]}\n\n`;
      });
      text += "Gostaria de agendar minha consulta!";
      return `https://api.whatsapp.com/send?phone=5569992616453&text=${encodeURIComponent(text)}`;
    }
    return EXPERT.whatsapp;
  };

  // Marquee Ticker Content
  const TickerItems = useMemo(() => (
    <div className="flex items-center gap-12 text-white/90 text-[11px] uppercase tracking-widest font-bold px-6">
      <button onClick={() => scrollToSection('about')} className="hover:text-gold transition-colors">Sobre Mim</button>
      <button onClick={() => scrollToSection('results')} className="hover:text-gold transition-colors">Prova Visual</button>
      <button onClick={() => scrollToSection('heart')} className="hover:text-gold transition-colors flex items-center gap-1">Harmonização <span className="text-green-500">💚</span></button>
      <button onClick={() => scrollToSection('location')} className="hover:text-gold transition-colors">Onde nos Encontrar</button>
      <button onClick={() => scrollToSection('contact')} className="hover:text-gold transition-colors">Contato</button>
      <span className="text-gold opacity-50">•</span>
    </div>
  ), []);

  // --- SUB-COMPONENTS ---

  const Ticker = () => (
    <div className="fixed top-0 left-0 right-0 z-[60] h-12 glass-dark overflow-hidden flex items-center border-b border-white/5">
      <div className="animate-marquee">
        {TickerItems}
        {TickerItems}
        {TickerItems}
        {TickerItems}
      </div>
    </div>
  );

  const WelcomeOverlay = () => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overlay-mask backdrop-blur-sm">
      <div className="relative z-10 w-full max-w-sm space-y-4 text-center text-white fade-in bg-black/50 p-6 rounded-[2rem] border border-white/10 shadow-2xl">
        <div className="mb-2 inline-block px-3 py-1 rounded-full border border-gold text-[9px] tracking-[0.15em] uppercase font-bold text-gold">
          Exclusividade Dra. Maria Letícia
        </div>
        <h1 className="text-3xl font-bold leading-tight font-serif">
          Bem-vinda ao seu <br/><span className="text-gold italic">Novo Momento</span>
        </h1>
        <p className="text-neutral-300 text-xs leading-relaxed px-2">
          Como podemos transformar sua autoestima hoje? Escolha como deseja prosseguir:
        </p>
        <div className="space-y-3 pt-2">
          <button 
            onClick={handleStartQuiz}
            className="w-full py-4 bg-gold text-white hover:bg-yellow-600 transition-all rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg text-sm"
          >
            FAZER AVALIAÇÃO <ChevronRight size={18} />
          </button>
          <a 
            href={EXPERT.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-4 bg-white text-neutral-900 hover:bg-neutral-100 transition-all rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg text-sm"
          >
            FALAR NO WHATSAPP <MessageCircle size={18} className="text-green-600" />
          </a>
          <button 
            onClick={handleGoDirectToSite}
            className="w-full py-3 bg-white/5 border border-white/10 hover:bg-white/10 transition-all rounded-xl font-medium text-[11px] tracking-wide"
          >
            CONHECER O SITE PRIMEIRO
          </button>
        </div>
      </div>
    </div>
  );

  const QuizOverlay = () => {
    const progress = ((quizIdx + 1) / QUIZ_QUESTIONS.length) * 100;
    return (
      <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-4 overlay-mask backdrop-blur-md overflow-hidden">
        {/* Compact Hero Label */}
        <div className="absolute top-8 flex flex-col items-center gap-2 animate-bounce">
            <div className="w-14 h-14 rounded-full border-2 border-gold p-0.5 bg-white shadow-2xl">
                <img src={EXPERT.heroImage} alt="Dr. Maria Letícia" className="w-full h-full object-cover rounded-full" />
            </div>
            <p className="text-white signature text-xl">Dra. Maria Letícia</p>
        </div>

        <div className="w-full max-w-sm bg-white rounded-[1.5rem] p-5 pt-8 shadow-2xl relative fade-in border border-neutral-100 mt-16">
          <div className="text-center mb-4">
            <div className="flex justify-between items-center mb-2 px-1">
                <span className="text-[8px] uppercase tracking-widest text-neutral-400 font-bold">Avaliação</span>
                <span className="text-gold font-bold text-[10px]">{quizIdx + 1}/{QUIZ_QUESTIONS.length}</span>
            </div>
            <div className="w-full h-1 bg-neutral-100 rounded-full mb-6">
              <div 
                className="h-full bg-gold transition-all duration-500 rounded-full shadow-[0_0_8px_rgba(212,175,55,0.4)]" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <h2 className="text-lg font-serif text-neutral-800 leading-tight px-1 font-bold">
              {QUIZ_QUESTIONS[quizIdx].question}
            </h2>
          </div>

          <div className="space-y-2">
            {QUIZ_QUESTIONS[quizIdx].options.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleAnswer(opt)}
                className="w-full py-3 px-4 text-left border border-neutral-100 hover:border-gold hover:bg-neutral-50 rounded-xl transition-all flex items-center justify-between group shadow-sm active:scale-[0.98]"
              >
                <span className="text-[13px] font-semibold text-neutral-700">{opt}</span>
                <ArrowRight size={16} className="text-neutral-300 group-hover:text-gold transition-colors" />
              </button>
            ))}
          </div>

          <button 
              onClick={handleGoDirectToSite}
              className="w-full mt-6 text-neutral-400 text-[8px] uppercase tracking-widest font-bold hover:text-neutral-600 transition-colors"
          >
              Pular avaliação
          </button>
        </div>
      </div>
    );
  };

  const ResultOverlay = () => (
    <div className="fixed inset-0 z-[100] bg-neutral-950 text-white flex flex-col items-center p-4 overflow-y-auto no-scrollbar">
      <div className="w-full max-w-sm my-auto space-y-5 text-center py-6 fade-in">
        {/* Compact Image Section */}
        <div className="flex justify-center relative">
          <div className="relative">
            <img 
              src={EXPERT.heroImage} 
              alt="Dra. Maria Letícia" 
              className="w-36 h-48 object-cover rounded-[1.5rem] border border-gold/40 shadow-2xl" 
            />
            <div className="absolute -bottom-3 -right-3 bg-gold p-2 rounded-full shadow-[0_5px_15px_rgba(212,175,55,0.6)]">
              <CheckCircle2 size={24} className="text-white" />
            </div>
          </div>
          <div className="absolute top-0 left-0 -translate-x-6 opacity-10 pointer-events-none">
            <Heart size={60} fill="white" />
          </div>
        </div>

        {/* Compact Text Section */}
        <div className="space-y-2">
          <h3 className="text-gold uppercase tracking-[0.2em] font-bold text-[9px]">Perfil Compatível. Você é a Paciente ideal.</h3>
          <h1 className="text-2xl font-serif font-bold leading-tight">Acesso Liberado</h1>
          <p className="text-neutral-400 leading-snug text-xs px-2">
            Com base nas suas respostas, o <span className="text-white font-bold underline decoration-gold">Método da Dra. Maria Letícia</span> consegue entregar exatamente a naturalidade e segurança que você procura.
          </p>
        </div>

        {/* Compact Buttons Section */}
        <div className="space-y-3 px-1">
          <a 
            href={generateWhatsAppUrl(true)}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full py-4 bg-gold text-white rounded-xl font-bold shadow-lg transition-transform active:scale-[0.97] text-sm uppercase tracking-tight"
          >
            1- Enviar minha avaliação a DRA
          </a>
          <a 
            href={generateWhatsAppUrl(false)}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full py-4 bg-white text-neutral-950 rounded-xl font-bold shadow-lg transition-transform active:scale-[0.97] text-sm uppercase tracking-tight"
          >
            2- CHAMAR NO WHATSAPP SEM COMPROMISSO
          </a>
          <button 
            onClick={handleGoDirectToSite}
            className="block w-full py-3 text-neutral-500 font-bold text-[9px] tracking-widest uppercase border border-white/5 rounded-xl hover:bg-white/5"
          >
            3- NÃO ENVIAR E CONTINUAR NO SITE
          </button>
        </div>
      </div>
    </div>
  );

  const AnalyzingOverlay = () => (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-6 bg-white/95 backdrop-blur-xl">
      <div className="w-28 h-28 rounded-full border-4 border-gold p-1 mb-10 relative">
          <img src={EXPERT.heroImage} alt="Dr. Maria Letícia" className="w-full h-full object-cover rounded-full" />
          <div className="absolute inset-0 border-4 border-gold border-t-transparent rounded-full animate-spin"></div>
      </div>
      <h2 className="text-2xl font-serif text-neutral-800 mb-2">Analisando...</h2>
      <p className="text-neutral-500 text-sm mb-10 tracking-widest uppercase font-bold text-[10px]">Filtrando resultados compatíveis</p>
      <div className="w-full max-w-[240px] h-1.5 bg-neutral-100 rounded-full overflow-hidden mb-4">
        <div 
          className="h-full bg-gold transition-all duration-300" 
          style={{ width: `${loadingProgress}%` }}
        ></div>
      </div>
      <p className="font-bold text-gold text-xl tracking-tighter">{loadingProgress}%</p>
    </div>
  );

  // --- MAIN CONTENT (LANDING PAGE) ---
  return (
    <div className="relative min-h-screen bg-white">
      {/* Ticker Nav */}
      <Ticker />

      {/* Overlay Screens */}
      {currentStep === AppState.WELCOME && <WelcomeOverlay />}
      {currentStep === AppState.QUIZ && <QuizOverlay />}
      {currentStep === AppState.ANALYZING && <AnalyzingOverlay />}
      {currentStep === AppState.RESULT && <ResultOverlay />}

      {/* Hero Section */}
      <section id="hero" className="pt-28 pb-16 px-6 overflow-hidden">
        <div className="max-w-screen-xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1 space-y-8 fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-neutral-50 border border-neutral-100 text-neutral-600 text-[10px] font-bold uppercase tracking-[0.1em]">
               <ShieldCheck size={14} className="text-gold" /> Autoridade Dra. Maria Letícia
            </div>
            <h1 className="text-4xl md:text-6xl font-serif leading-[1.1] text-neutral-900 font-bold">
               Realço sua beleza <span className="text-gold">única</span> com técnica, sensibilidade e propósito.
            </h1>
            <p className="text-lg text-neutral-600 leading-relaxed max-w-lg">
                Harmonização Facial não é sobre mudar quem você é, mas sobre devolver a confiança de ser exatamente você, só que ainda mais iluminada.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
                <a 
                    href={EXPERT.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-8 py-5 bg-gold text-white rounded-2xl font-bold flex items-center justify-center gap-3 shadow-[0_15px_30px_rgba(212,175,55,0.4)] hover:scale-[1.02] transition-transform"
                >
                    AGENDAR CONSULTA NO WHATSAPP <MessageCircle size={20} />
                </a>
            </div>
          </div>
          <div className="order-1 lg:order-2 relative fade-in">
             <div className="relative aspect-[3/4] w-full max-w-sm mx-auto rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white">
                <img src={EXPERT.heroImage} alt="Dra. Maria Letícia" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
             </div>
             {/* Signature Float */}
             <div className="absolute -bottom-8 -right-4 bg-white px-8 py-6 rounded-[2rem] shadow-2xl border border-neutral-50 text-center">
                <p className="signature text-4xl text-neutral-800">Maria Letícia</p>
                <p className="text-[10px] uppercase tracking-widest text-gold font-bold mt-1">Sua Harmonização Facial</p>
             </div>
          </div>
        </div>
      </section>

      {/* Video & Transformation */}
      <section className="py-20 bg-neutral-950 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 blur-[120px] rounded-full"></div>
        <div className="max-w-screen-xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
            <div className="relative group rounded-[2.5rem] overflow-hidden aspect-[9/16] md:aspect-video shadow-2xl border border-white/5 ring-4 ring-white/5">
                <video 
                    ref={videoRef}
                    src={EXPERT.videoUrl} 
                    className="w-full h-full object-cover" 
                    autoPlay 
                    loop 
                    muted 
                    playsInline
                />
            </div>
            <div className="space-y-6">
                <h2 className="text-4xl font-serif font-bold text-white">Sinta a diferença de um cuidado único.</h2>
                <p className="text-neutral-400 leading-relaxed text-lg">
                    Descubra como a beleza pode ser realçada with técnica, sensibilidade e propósito. 
                    Sinta o que significa ser cuidada por quem entende que sua beleza é única e merece attention exclusiva.
                </p>
                <div className="pt-4 flex items-center gap-4">
                   <div className="w-12 h-12 rounded-xl bg-gold/20 flex items-center justify-center text-gold">
                      <Star fill="currentColor" />
                   </div>
                   <span className="text-sm font-bold uppercase tracking-widest text-white/80">Naturalidade & Segurança</span>
                </div>
            </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-28 px-6 bg-white overflow-hidden">
        <div className="max-w-screen-xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
           <div className="grid grid-cols-2 gap-4 relative">
              <div className="absolute inset-0 bg-gold/5 blur-[100px] -z-10"></div>
              <img src={EXPERT.authorityImages[0]} alt="Authority 1" className="rounded-3xl shadow-xl mt-12 hover:-translate-y-2 transition-transform" />
              <img src={EXPERT.authorityImages[1]} alt="Authority 2" className="rounded-3xl shadow-xl hover:-translate-y-2 transition-transform" />
           </div>
           <div className="space-y-8">
              <h2 className="text-4xl font-serif text-neutral-900 font-bold">A arte de harmonizar com propósito.</h2>
              <p className="text-neutral-600 text-lg leading-relaxed">
                Minha jornada na harmonização facial não é sobre protocolos prontos. É sobre entender a história que seu rosto conta e como podemos realçar sua melhor versão sem perder sua essência.
              </p>
              <div className="grid gap-6">
                {[
                  'Protocolos 100% personalizados para cada rosto',
                  'Tecnologia de ponta e produtos premium importados',
                  'Foco absoluto em resultados que "não parecem feitos"',
                  'Acompanhamento VIP antes e após cada procedimento'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-4 group">
                    <div className="w-6 h-6 rounded-full bg-gold/10 text-gold flex items-center justify-center group-hover:bg-gold group-hover:text-white transition-all">
                       <CheckCircle2 size={14} />
                    </div>
                    <span className="text-neutral-700 font-medium">{item}</span>
                  </div>
                ))}
              </div>
              <div className="pt-6">
                 <p className="text-neutral-400 text-sm mb-2">Com carinho,</p>
                 <div className="signature text-5xl text-neutral-900">Dra. Maria Letícia</div>
              </div>
           </div>
        </div>
      </section>

      {/* Results Slider (Transformações) */}
      <section id="results" className="py-28 bg-neutral-50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-neutral-200 to-transparent"></div>
        <div className="max-w-screen-xl mx-auto flex flex-col items-center text-center mb-16 space-y-4 px-6">
            <h2 className="text-4xl font-serif text-neutral-900 font-bold w-full text-center">Transformações</h2>
            <p className="text-neutral-500 max-w-lg mx-auto text-center">Deslize para ver resultados que provam: a naturalidade é o segredo da verdadeira beleza.</p>
        </div>
        
        <div className="relative overflow-hidden">
            <div className="animate-gallery gap-6 px-4">
                {[...GALLERY_RESULTS, ...GALLERY_RESULTS].map((img, i) => (
                    <div key={i} className="flex-shrink-0 w-[260px] md:w-[320px] group relative rounded-3xl overflow-hidden aspect-[4/5] shadow-xl transition-all cursor-pointer ring-1 ring-black/5">
                        <img src={img} alt={`Result ${i}`} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                             <span className="text-white text-xs font-bold uppercase tracking-widest">Resultado Real</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
        
        <div className="w-full text-center mt-12 px-6">
            <p className="text-neutral-400 text-[10px] uppercase tracking-widest font-bold">
                *Resultados individuais podem variar. Fotos autorizadas.
            </p>
        </div>
      </section>

      {/* Heart Slider (Harmonização de 💚) */}
      <section id="heart" className="py-28 bg-[#042f2c] text-white relative overflow-hidden">
        <div className="max-w-screen-xl mx-auto px-6 mb-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
                <div className="space-y-4 text-center md:text-left">
                    <div className="inline-block px-4 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-[10px] font-bold uppercase tracking-widest">
                       Foco em Detalhes
                    </div>
                    <h2 className="text-5xl font-serif font-bold">Harmonização de <span className="text-green-500">💚</span></h2>
                    <p className="text-neutral-400 max-w-md text-lg">O cuidado que seu rosto merece, feito com o coração.</p>
                </div>
                <div className="flex flex-col items-center gap-2 p-6 rounded-3xl bg-white/5 border border-white/10 text-center mx-auto md:mx-0">
                    <Heart size={32} className="text-green-500 animate-pulse" />
                    <p className="text-xs uppercase tracking-widest font-bold">Beleza Ética</p>
                </div>
            </div>
        </div>

        <div className="relative overflow-hidden">
            <div className="animate-gallery-reverse gap-6 px-4">
                {[...GALLERY_HEART, ...GALLERY_HEART].map((img, i) => (
                    <div key={i} className="flex-shrink-0 w-[240px] md:w-[300px] aspect-square rounded-[2rem] overflow-hidden shadow-2xl ring-1 ring-white/10 group">
                        <img src={img} alt={`Heart Detail ${i}`} className="w-full h-full object-cover filter brightness-90 group-hover:brightness-110 transition-all duration-700" />
                    </div>
                ))}
            </div>
        </div>
      </section>

      {/* Testimonials Slider (O que minhas pacientes dizem) */}
      <section className="py-28 bg-white overflow-hidden relative">
        <div className="max-w-screen-xl mx-auto px-6 mb-16">
            <div className="flex items-center justify-center gap-4">
               <div className="h-px w-12 bg-gold/30"></div>
               <h2 className="text-3xl font-serif text-neutral-900 text-center font-bold px-2">O que elas dizem</h2>
               <div className="h-px w-12 bg-gold/30"></div>
            </div>
        </div>

        <div className="relative overflow-hidden">
            <div className="animate-gallery gap-8 px-4">
                {[...TESTIMONIALS, ...TESTIMONIALS].map((img, i) => (
                    <div key={i} className="flex-shrink-0 w-[280px] md:w-[340px] hover:-translate-y-2 transition-transform duration-500">
                        <img src={img} alt={`Feedback ${i}`} className="w-full rounded-3xl shadow-2xl border border-neutral-100" />
                    </div>
                ))}
            </div>
        </div>
      </section>

      {/* Location */}
      <section id="location" className="py-28 px-6 bg-neutral-50">
        <div className="max-w-screen-xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
                <div className="w-16 h-16 rounded-2xl bg-gold/10 flex items-center justify-center text-gold shadow-lg shadow-gold/5">
                    <MapPin size={32} />
                </div>
                <h2 className="text-4xl font-serif font-bold text-neutral-900">Privacidade & Conforto em Porto Velho</h2>
                <p className="text-neutral-600 text-lg leading-relaxed">
                    Meu consultório foi planejado para ser um refúgio de autocuidado. Localizado em uma área nobre de Porto Velho, garantindo sua privacidade e conveniência.
                </p>
                <div className="p-8 bg-white rounded-3xl border border-neutral-200 space-y-3 shadow-sm">
                    <p className="text-xs uppercase tracking-widest text-neutral-400 font-bold">Endereço Exclusivo</p>
                    <p className="text-xl font-serif font-bold text-neutral-800">{EXPERT.location}</p>
                    <div className="pt-4">
                        <a 
                            href={EXPERT.whatsapp}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-neutral-900 text-white rounded-xl font-bold text-sm shadow-xl"
                        >
                            Ver Rota no Mapa <ChevronRight size={16} />
                        </a>
                    </div>
                </div>
            </div>
            <div className="rounded-[3rem] overflow-hidden h-[450px] shadow-3xl border-8 border-white group">
                <iframe 
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126137.24042456455!2d-63.957262078657154!3d-8.761042790757788!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9232500854c30e79%3A0x8683e39031c238b7!2sPorto%20Velho%2C%20RO!5e0!3m2!1spt-BR!2sbr!4v1714412345678!5m2!1spt-BR!2sbr" 
                    width="100%" 
                    height="100%" 
                    style={{ border: 0 }} 
                    allowFullScreen 
                    loading="lazy" 
                    className="group-hover:scale-105 transition-transform duration-1000"
                ></iframe>
            </div>
        </div>
      </section>

      {/* Final CTA */}
      <section id="contact" className="py-32 px-6 bg-gold relative overflow-hidden text-center">
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
           <Heart size={400} className="absolute -top-20 -left-20 text-white rotate-12" />
        </div>
        <div className="max-w-3xl mx-auto space-y-10 relative z-10">
            <h2 className="text-5xl font-serif font-bold text-white leading-tight">Vamos iniciar sua jornada de transformation?</h2>
            <p className="text-white/90 text-xl max-w-xl mx-auto">
                Clique abaixo para falar comigo diretamente. Estou ansiosa para realçar o que você tem de melhor.
            </p>
            <div className="flex flex-col items-center gap-6">
                <a 
                    href={EXPERT.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative inline-flex items-center gap-4 px-12 py-7 bg-neutral-950 text-white rounded-full font-bold text-xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] hover:scale-105 transition-all"
                >
                    AGENDAR MINHA CONSULTA <MessageCircle size={28} />
                </a>
                <p className="text-white/60 text-sm font-medium tracking-widest uppercase">Consultas com Dra. Maria Letícia | Atendimento Exclusivo</p>
            </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-6 bg-neutral-950 text-white text-center">
        <div className="max-w-screen-xl mx-auto space-y-10">
            <div className="signature text-6xl text-gold">Maria Letícia</div>
            <div className="flex justify-center gap-8">
                <a href={EXPERT.instagram} target="_blank" rel="noopener noreferrer" className="p-3 rounded-full bg-white/5 hover:bg-gold transition-colors text-white">
                    <Instagram />
                </a>
                <a href={EXPERT.whatsapp} target="_blank" rel="noopener noreferrer" className="p-3 rounded-full bg-white/5 hover:bg-gold transition-colors text-white">
                    <MessageCircle />
                </a>
            </div>
            <div className="pt-10 border-t border-white/5 flex flex-col items-center gap-4">
                <p className="text-[10px] text-neutral-500 uppercase tracking-[0.3em]">© 2024 Harmonização Facial Premium | Porto Velho - RO</p>
                <div className="flex gap-4">
                   <div className="w-1.5 h-1.5 rounded-full bg-gold"></div>
                   <div className="w-1.5 h-1.5 rounded-full bg-white/20"></div>
                   <div className="w-1.5 h-1.5 rounded-full bg-white/20"></div>
                </div>
            </div>
        </div>
      </footer>

      {/* Floating Action Button (Mobile Only) */}
      <a 
        href={EXPERT.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-8 right-8 z-[70] p-5 bg-green-500 text-white rounded-full shadow-[0_15px_40px_rgba(34,197,94,0.5)] lg:hidden hover:scale-110 active:scale-95 transition-all animate-bounce"
      >
        <MessageCircle size={32} />
      </a>
    </div>
  );
};

export default App;
