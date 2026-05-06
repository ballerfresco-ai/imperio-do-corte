import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Scissors, Calendar, MapPin, Phone, Menu, X, ArrowRight, Check, User, Clock, ChevronRight } from 'lucide-react';
import { getServices, getBarbers, createAppointment } from './services/db';
import { cn } from './lib/utils';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import AdminDashboard from './components/AdminDashboard';
import { LogIn } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [services, setServices] = useState<any[]>([]);
  const [barbers, setBarbers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [servicesData, barbersData] = await Promise.all([
          getServices(),
          getBarbers()
        ]);
        setServices(servicesData || []);
        setBarbers(barbersData || []);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isAdminMode) {
    return <AdminDashboard onExit={() => setIsAdminMode(false)} />;
  }

  return (
    <div className="min-h-screen bg-black text-white selection:bg-gold selection:text-black">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-black/80 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => setActiveTab('home')}
          >
            <div className="w-10 h-10 bg-gold flex items-center justify-center rounded-sm">
              <Scissors className="text-black w-6 h-6" />
            </div>
            <span className="font-display italic text-2xl tracking-tight">Império <span className="text-gold">do Corte</span></span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8 text-sm font-medium uppercase tracking-widest">
            {['home', 'serviços', 'agendar', 'sobre'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab === 'serviços' ? 'services' : tab === 'agendar' ? 'booking' : tab)}
                className={cn(
                  "transition-colors hover:text-gold",
                  activeTab === (tab === 'serviços' ? 'services' : tab === 'agendar' ? 'booking' : tab) ? "text-gold" : "text-white/60"
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <button className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-black pt-24 px-6 md:hidden"
          >
            <div className="flex flex-col gap-6 text-2xl font-display italic">
              {['home', 'services', 'booking', 'about'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab);
                    setIsMenuOpen(false);
                  }}
                  className="text-left py-4 border-b border-white/10"
                >
                  {tab === 'home' ? 'Home' : tab === 'services' ? 'Serviços' : tab === 'booking' ? 'Agendar' : 'Sobre'}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="pt-20">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && <Home key="home" onBook={() => setActiveTab('booking')} />}
          {activeTab === 'services' && <Services key="services" services={services} onBook={() => setActiveTab('booking')} />}
          {activeTab === 'booking' && <Booking key="booking" services={services} barbers={barbers} />}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white/5 border-t border-white/10 py-16 px-6 mt-20">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12">
          <div className="col-span-2">
            <h3 className="font-display italic text-3xl mb-6">Império <span className="text-gold">do Corte</span></h3>
            <p className="text-white/60 max-w-md mb-8">
              Onde a tradição encontra o estilo moderno. Venha viver a experiência completa em barbearia.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-gold hover:text-black transition-all">
                <Scissors className="w-4 h-4" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-gold hover:text-black transition-all">
                <Scissors className="w-4 h-4" />
              </a>
            </div>
          </div>
          <div>
            <h4 className="uppercase text-xs font-bold tracking-widest text-gold mb-6">Localização</h4>
            <div className="flex items-start gap-3 text-white/60">
              <MapPin className="w-5 h-5 shrink-0" />
              <p>Rua de Exemplo, 123<br />Centro, Sua Cidade - SC</p>
            </div>
          </div>
          <div>
            <h4 className="uppercase text-xs font-bold tracking-widest text-gold mb-6">Contato</h4>
            <div className="flex items-start gap-3 text-white/60 mb-4">
              <Phone className="w-5 h-5 shrink-0" />
              <p>(11) 99999-9999</p>
            </div>
            <div className="flex items-start gap-3 text-white/60">
              <Clock className="w-5 h-5 shrink-0" />
              <p>Seg - Sáb: 09h às 20h</p>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-white/40 text-xs">
          <p>&copy; 2026 Império do Corte. Todos os direitos reservados.</p>
          <button 
            onClick={() => setIsAdminMode(true)}
            className="flex items-center gap-2 hover:text-gold transition-colors uppercase tracking-[0.2em]"
          >
            <LogIn className="w-3 h-3" /> ACESSO ADMIN
          </button>
        </div>
      </footer>
    </div>
  );
}

function Home({ onBook }: { onBook: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-20"
    >
      {/* Hero Section */}
      <section className="relative h-[85vh] flex items-center px-6 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent z-10" />
          <img 
            src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=2670" 
            className="w-full h-full object-cover grayscale opacity-50 transition-transform duration-10000 hover:scale-110"
            alt="Barber Shop"
          />
        </div>

        <div className="relative z-20 max-w-7xl mx-auto w-full">
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-gold uppercase tracking-[0.3em] text-xs font-bold mb-6"
          >
            Seja bem-vindo ao
          </motion.p>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="title-display mb-10"
          >
            Império <br />
            <span className="text-gold">do Corte</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-white/60 text-lg max-w-xl mb-12"
          >
            Resgatando a essência da barbearia clássica com um toque de modernidade e sofisticação. Sua melhor versão começa aqui.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap gap-6"
          >
            <button onClick={onBook} className="btn-primary flex items-center gap-2">
              AGENDAR AGORA <ArrowRight className="w-4 h-4" />
            </button>
            <button className="px-8 py-3 border border-white/20 hover:border-white transition-colors text-sm font-bold tracking-widest px-8">
              VER SERVIÇOS
            </button>
          </motion.div>
        </div>
      </section>

      {/* Featured Services Teaser */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div className="max-w-2xl">
            <h2 className="font-display italic text-5xl mb-6">Excelência em <span className="text-gold">cada detalhe</span></h2>
            <p className="text-white/60 text-lg">
              Nossos profissionais são especialistas em cortes clássicos e modernos, barboterapia e cuidados masculinos.
            </p>
          </div>
          <button className="text-gold flex items-center gap-2 text-sm font-bold tracking-widest hover:translate-x-2 transition-transform">
            TODOS OS SERVIÇOS <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            { name: "Corte Social", price: "R$ 60,00", desc: "O clássico que nunca sai de moda.", icon: Scissors },
            { name: "Barba Terapia", price: "R$ 45,00", desc: "Tratamento completo com toalha quente.", icon: User },
            { name: "Combo Império", price: "R$ 95,00", desc: "Corte e barba com tratamento vip.", icon: Check },
          ].map((item, idx) => (
            <div key={idx} className="glass-card hover:bg-white/10 transition-colors group">
              <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center mb-6 group-hover:bg-gold group-hover:text-black transition-colors">
                <item.icon className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-display italic mb-2">{item.name}</h3>
              <p className="text-white/50 text-sm mb-6">{item.desc}</p>
              <div className="text-gold font-bold">{item.price}</div>
            </div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}

function Services({ services, onBook }: { services: any[], onBook: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-6 py-20"
    >
      <div className="text-center max-w-3xl mx-auto mb-20">
        <h2 className="font-display italic text-7xl mb-6">Nosso <span className="text-gold">Catálogo</span></h2>
        <p className="text-white/50">Confira nossa gama completa de serviços e tratamentos projetados exclusivamente para o público masculino.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-12">
        {services.length > 0 ? (
          services.map((service) => (
            <div key={service.id} className="flex gap-8 group">
              <div className="w-24 h-24 shrink-0 overflow-hidden bg-white/5 border border-white/10">
                <img 
                  src={service.imageUrl || "https://images.unsplash.com/photo-1599351473430-28841f3bb3aa?auto=format&fit=crop&q=80&w=300"} 
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-500" 
                  alt={service.name}
                />
              </div>
              <div className="flex-1 border-b border-white/10 pb-8">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-2xl font-display italic group-hover:text-gold transition-colors">{service.name}</h3>
                  <span className="text-gold font-bold">R$ {service.price.toFixed(2)}</span>
                </div>
                <p className="text-white/50 text-sm mb-4 line-clamp-2">{service.description}</p>
                <div className="flex items-center gap-4 text-xs tracking-widest uppercase font-bold text-white/30">
                  <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {service.duration} MIN</span>
                  <button onClick={onBook} className="text-gold hover:text-white transition-colors">AGENDAR AGORA</button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-2 py-20 text-center text-white/20 italic border border-dashed border-white/10">
            Nenhum serviço cadastrado no momento.
          </div>
        )}
      </div>
    </motion.div>
  );
}

function Booking({ services, barbers }: { services: any[], barbers: any[] }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    serviceId: '',
    barberId: '',
    date: '',
    time: '',
    name: '',
    phone: '',
    email: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await createAppointment({
        ...formData,
        startTime: new Date(`${formData.date}T${formData.time}`).toISOString()
      });
      setSuccess(true);
    } catch (err) {
      alert("Erro ao realizar agendamento. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-xl mx-auto px-6 py-40 text-center">
        <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-8">
          <Check className="text-green-500 w-10 h-10" />
        </div>
        <h2 className="font-display italic text-5xl mb-4">Agendado com <span className="text-gold">Sucesso!</span></h2>
        <p className="text-white/50 mb-10">Seu horário foi reservado. Em breve entraremos em contato para confirmar os detalhes.</p>
        <button 
          onClick={() => window.location.reload()} 
          className="btn-primary"
        >
          VOLTAR PARA O INÍCIO
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-20">
      <div className="flex items-center gap-4 mb-12">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all",
              step === s ? "bg-gold text-black scale-110 shadow-[0_0_15px_rgba(212,175,55,0.4)]" : 
              step > s ? "bg-white/10 text-gold" : "bg-white/5 text-white/30"
            )}>
              {step > s ? <Check className="w-4 h-4" /> : s}
            </div>
            {s < 3 && <div className="w-12 h-[1px] bg-white/10" />}
          </div>
        ))}
      </div>

      <div className="glass-card min-h-[500px] flex flex-col">
        {step === 1 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1"
          >
            <h3 className="text-2xl font-display italic mb-8">Escolha o <span className="text-gold">Serviço</span></h3>
            <div className="grid gap-4">
              {services.map((service) => (
                <button
                  key={service.id}
                  onClick={() => setFormData({ ...formData, serviceId: service.id })}
                  className={cn(
                    "flex items-center justify-between p-6 border transition-all text-left",
                    formData.serviceId === service.id ? "border-gold bg-gold/5" : "border-white/10 bg-white/5 hover:border-white/30"
                  )}
                >
                  <div>
                    <p className="font-bold">{service.name}</p>
                    <p className="text-xs text-white/40 uppercase tracking-widest mt-1">{service.duration} MIN</p>
                  </div>
                  <span className="text-gold font-mono">R$ {service.price.toFixed(2)}</span>
                </button>
              ))}
              {services.length === 0 && <p className="text-white/30 italic">Carregando serviços...</p>}
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1"
          >
            <h3 className="text-2xl font-display italic mb-8">Data e <span className="text-gold">Horário</span></h3>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className="text-xs uppercase tracking-widest text-white/40 font-bold">Data do Atendimento</label>
                <input 
                  type="date"
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 p-4 focus:border-gold outline-none text-white"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="space-y-4">
                <label className="text-xs uppercase tracking-widest text-white/40 font-bold">Horário Disponível</label>
                <div className="grid grid-cols-3 gap-2">
                  {['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'].map((t) => (
                    <button
                      key={t}
                      onClick={() => setFormData({ ...formData, time: t })}
                      className={cn(
                        "p-3 text-sm font-mono border transition-all",
                        formData.time === t ? "border-gold bg-gold text-black" : "border-white/10 bg-white/5 hover:border-white/30"
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-12 space-y-4">
                <label className="text-xs uppercase tracking-widest text-white/40 font-bold">Barbeiro de Preferência</label>
                <div className="grid grid-cols-2 gap-4">
                  {barbers.map((barber) => (
                    <button
                      key={barber.id}
                      onClick={() => setFormData({ ...formData, barberId: barber.id })}
                      className={cn(
                        "flex items-center gap-4 p-4 border transition-all text-left",
                        formData.barberId === barber.id ? "border-gold bg-gold/5" : "border-white/10 bg-white/5 hover:border-white/30"
                      )}
                    >
                      <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                        <User className="w-5 h-5 text-gold" />
                      </div>
                      <span className="font-bold text-sm">{barber.name}</span>
                    </button>
                  ))}
                  {barbers.length === 0 && <p className="text-white/30 italic">Carregando barbeiros...</p>}
                </div>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1"
          >
            <h3 className="text-2xl font-display italic mb-8">Seus <span className="text-gold">Dados</span></h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-white/40 font-bold">Nome Completo</label>
                <input 
                  type="text"
                  placeholder="Ex: João Silva"
                  className="w-full bg-white/5 border border-white/10 p-4 focus:border-gold outline-none text-white transition-all"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-white/40 font-bold">WhatsApp / Celular</label>
                  <input 
                    type="tel"
                    placeholder="(11) 99999-9999"
                    className="w-full bg-white/5 border border-white/10 p-4 focus:border-gold outline-none text-white transition-all"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-white/40 font-bold">Email (Opcional)</label>
                  <input 
                    type="email"
                    placeholder="email@exemplo.com"
                    className="w-full bg-white/5 border border-white/10 p-4 focus:border-gold outline-none text-white transition-all"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="mt-12 p-6 bg-gold/5 border border-gold/20">
              <h4 className="text-gold uppercase tracking-[0.2em] text-[10px] font-bold mb-4">Resumo do Agendamento</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-white/40 mb-1">Serviço</p>
                  <p className="font-bold">{services.find(s => s.id === formData.serviceId)?.name || 'Não selecionado'}</p>
                </div>
                <div>
                  <p className="text-white/40 mb-1">Data e Hora</p>
                  <p className="font-bold">{formData.date ? format(new Date(`${formData.date}T00:00:00`), "dd/MM", { locale: ptBR }) : ''} às {formData.time || '--:--'}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        <div className="mt-12 flex justify-between gap-4 pt-8 border-t border-white/10">
          <button 
            disabled={step === 1}
            onClick={() => setStep(step - 1)}
            className="px-6 py-3 border border-white/10 text-xs font-bold tracking-widest uppercase hover:bg-white/5 disabled:opacity-20"
          >
            Anterior
          </button>
          {step < 3 ? (
            <button 
              disabled={(step === 1 && !formData.serviceId) || (step === 2 && (!formData.date || !formData.time || !formData.barberId))}
              onClick={() => setStep(step + 1)}
              className="px-8 py-3 bg-gold text-black text-xs font-bold tracking-widest uppercase hover:bg-white transition-all disabled:opacity-50"
            >
              Próximo
            </button>
          ) : (
            <button 
              disabled={!formData.name || !formData.phone || isSubmitting}
              onClick={handleSubmit}
              className="px-8 py-3 bg-gold text-black text-xs font-bold tracking-widest uppercase hover:bg-white transition-all flex items-center gap-2"
            >
              {isSubmitting ? 'AGENDANDO...' : 'FINALIZAR AGENDAMENTO'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
