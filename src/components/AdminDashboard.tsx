import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart3, 
  Users, 
  Calendar, 
  Scissors, 
  Plus, 
  LogOut, 
  Check, 
  X, 
  Trash2, 
  Clock, 
  Phone,
  Mail,
  User,
  Upload,
  AlertTriangle
} from 'lucide-react';
import { 
  auth, 
  db 
} from '../lib/firebase';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  getServices, 
  getBarbers, 
  getAppointments, 
  updateAppointmentStatus 
} from '../services/db';
import { 
  collection, 
  addDoc, 
  deleteDoc, 
  doc, 
  Timestamp 
} from 'firebase/firestore';
import { cn } from '../lib/utils';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const ADMIN_EMAIL = "ballerfresco@gmail.com";

export default function AdminDashboard({ onExit }: { onExit: () => void }) {
  const [user, setUser] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('appointments');
  const [appointments, setAppointments] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [barbers, setBarbers] = useState<any[]>([]);
  const [isAddingService, setIsAddingService] = useState(false);
  const [isAddingBarber, setIsAddingBarber] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      if (u && u.email !== ADMIN_EMAIL) {
        setError("Acesso negado. Apenas o administrador autorizado pode acessar esta área.");
        signOut(auth);
      } else {
        setUser(u);
        setError(null);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user && user.email === ADMIN_EMAIL) {
      const unsub = getAppointments(setAppointments);
      loadData();
      return () => unsub();
    }
  }, [user]);

  const loadData = async () => {
    const [s, b] = await Promise.all([getServices(), getBarbers()]);
    setServices(s || []);
    setBarbers(b || []);
  };

  const login = async () => {
    try {
      setError(null);
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (err: any) {
      setError("Erro ao tentar fazer login.");
    }
  };
  const logout = () => signOut(auth);

  if (!user || user.email !== ADMIN_EMAIL) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-6">
        <div className="glass-card max-w-md w-full text-center py-12">
          {error ? (
            <div className="mb-8">
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                 <AlertTriangle className="text-red-500 w-8 h-8" />
              </div>
              <h2 className="text-2xl font-display italic mb-2 text-red-500">Acesso Restrito</h2>
              <p className="text-white/50 text-sm">{error}</p>
            </div>
          ) : (
            <>
              <div className="w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-6">
                 <Users className="text-gold w-8 h-8" />
              </div>
              <h2 className="text-3xl font-display italic mb-2">Acesso <span className="text-gold">Admin</span></h2>
              <p className="text-white/50 mb-8">Faça login com sua conta autorizada.</p>
            </>
          )}
          
          <button 
            onClick={login}
            className="w-full btn-primary flex items-center justify-center gap-2"
          >
            ENTRAR COM GOOGLE
          </button>
          <button 
            onClick={onExit}
            className="mt-6 text-white/30 text-xs font-bold tracking-widest hover:text-white transition-colors"
          >
            VOLTAR AO SITE
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h2 className="text-4xl font-display italic mb-2">Painel de <span className="text-gold">Gestão</span></h2>
          <p className="text-white/40">Bem-vindo, {user.displayName}</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={onExit}
            className="px-6 py-2 border border-white/10 text-xs font-bold tracking-widest uppercase hover:bg-white/5"
          >
            Ver Site
          </button>
          <button 
            onClick={logout}
            className="px-6 py-2 bg-red-500/10 text-red-500 border border-red-500/20 text-xs font-bold tracking-widest uppercase hover:bg-red-500 hover:text-white transition-all flex items-center gap-2"
          >
            SAIR <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Sidebar Nav */}
        <div className="space-y-2">
          {[
            { id: 'appointments', label: 'Agendamentos', icon: Calendar },
            { id: 'services', label: 'Serviços', icon: Scissors },
            { id: 'barbers', label: 'Equipe', icon: Users },
            { id: 'stats', label: 'Estatísticas', icon: BarChart3 },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 text-sm font-bold tracking-wider uppercase transition-all border-l-2",
                activeTab === item.id 
                  ? "bg-gold/10 border-gold text-gold" 
                  : "border-transparent text-white/40 hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            {activeTab === 'appointments' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-display italic">Próximos <span className="text-gold">Agendamentos</span></h3>
                  <div className="flex gap-2">
                    <span className="px-3 py-1 bg-white/5 text-[10px] text-white/40 uppercase font-bold tracking-widest border border-white/10 rounded-full">
                      Total: {appointments.length}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  {appointments.map((apt) => (
                    <div key={apt.id} className="glass-card hover:bg-white/10 transition-colors">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex gap-4 items-start">
                          <div className={cn(
                            "w-12 h-12 rounded-full flex items-center justify-center shrink-0 border",
                            apt.status === 'confirmed' ? "border-green-500/50 bg-green-500/10 text-green-500" :
                            apt.status === 'pending' ? "border-gold/50 bg-gold/10 text-gold" :
                            "border-white/10 bg-white/5 text-white/30"
                          )}>
                            <Clock className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="font-bold text-lg">{apt.customerName}</p>
                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/40 mt-1">
                              <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {apt.customerPhone}</span>
                              <span className="flex items-center gap-1"><Scissors className="w-3.5 h-3.5" /> {services.find(s => s.id === apt.serviceId)?.name || 'Serviço Removido'}</span>
                              <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {barbers.find(b => b.id === apt.barberId)?.name || 'Qualquer'}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 pt-4 md:pt-0">
                          <div className="text-right">
                             <p className="font-bold text-gold">{format(new Date(apt.startTime), "HH:mm")}</p>
                             <p className="text-[10px] text-white/40 uppercase font-bold tracking-widest">{format(new Date(apt.startTime), "dd/MM/yy", { locale: ptBR })}</p>
                          </div>
                          <div className="flex gap-2">
                             {apt.status === 'pending' && (
                               <button 
                                 onClick={() => updateAppointmentStatus(apt.id, 'confirmed')}
                                 className="w-10 h-10 border border-white/10 rounded-full flex items-center justify-center hover:bg-green-500 hover:text-white hover:border-green-500 transition-all"
                               >
                                 <Check className="w-4 h-4" />
                               </button>
                             )}
                             <button className="w-10 h-10 border border-white/10 rounded-full flex items-center justify-center hover:bg-red-500 hover:text-white hover:border-red-500 transition-all">
                               <X className="w-4 h-4" />
                             </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {appointments.length === 0 && (
                    <div className="py-20 text-center text-white/20 italic border border-dashed border-white/10">
                      Nenhum agendamento encontrado.
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'services' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-display italic">Nossos <span className="text-gold">Serviços</span></h3>
                  <button 
                    onClick={() => setIsAddingService(true)}
                    className="px-4 py-2 bg-gold text-black text-xs font-bold tracking-widest flex items-center gap-2 hover:bg-white transition-colors"
                  >
                    <Plus className="w-4 h-4" /> NOVO SERVIÇO
                  </button>
                </div>

                {isAddingService && (
                  <AddServiceForm 
                    onClose={() => setIsAddingService(false)} 
                    onSaved={() => {
                      setIsAddingService(false);
                      loadData();
                    }} 
                  />
                )}

                {services.length === 0 && (
                  <div className="py-20 text-center border border-dashed border-white/10 flex flex-col items-center gap-4">
                    <p className="text-white/20 italic">Nenhum serviço cadastrado no momento.</p>
                    <button 
                      onClick={async () => {
                        const initialServices = [
                          { name: "Corte Social", price: 60, duration: 30, description: "Corte clássico tesoura ou máquina.", active: true },
                          { name: "Barba Terapia", price: 45, duration: 40, description: "Barba com toalha quente e óleos essenciais.", active: true },
                          { name: "Corte & Barba", price: 95, duration: 60, description: "Combo completo com desconto.", active: true },
                          { name: "Limpeza de Pele", price: 30, duration: 20, description: "Tratamento facial rápido.", active: true }
                        ];
                        for (const s of initialServices) {
                          await addDoc(collection(db, 'services'), s);
                        }
                        loadData();
                      }}
                      className="text-gold text-xs font-bold tracking-widest border border-gold/30 px-4 py-2 hover:bg-gold hover:text-black transition-all"
                    >
                      GERAR DADOS INICIAIS
                    </button>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-4">
                  {services.map((service) => (
                    <div key={service.id} className="glass-card flex justify-between items-center group">
                      <div className="flex gap-4 items-center">
                        <div className="w-12 h-12 bg-white/5 border border-white/10 flex items-center justify-center">
                          <Scissors className="w-5 h-5 text-gold/50 group-hover:text-gold transition-colors" />
                        </div>
                        <div>
                          <p className="font-bold">{service.name}</p>
                          <p className="text-xs text-white/40">R$ {service.price.toFixed(2)} • {service.duration} min</p>
                        </div>
                      </div>
                      <button 
                        onClick={async () => {
                          if (confirm('Deseja excluir este serviço?')) {
                             await deleteDoc(doc(db, 'services', service.id));
                             loadData();
                          }
                        }}
                        className="p-2 text-white/20 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'barbers' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-display italic">Nossa <span className="text-gold">Equipe</span></h3>
                  <button 
                    onClick={() => setIsAddingBarber(true)}
                    className="px-4 py-2 bg-gold text-black text-xs font-bold tracking-widest flex items-center gap-2 hover:bg-white transition-colors"
                  >
                    <Plus className="w-4 h-4" /> NOVO BARBEIRO
                  </button>
                </div>

                {isAddingBarber && (
                  <AddBarberForm 
                    onClose={() => setIsAddingBarber(false)} 
                    onSaved={() => {
                      setIsAddingBarber(false);
                      loadData();
                    }} 
                  />
                )}

                {barbers.length === 0 && (
                  <div className="py-20 text-center border border-dashed border-white/10 flex flex-col items-center gap-4">
                    <p className="text-white/20 italic">Nenhum barbeiro cadastrado no momento.</p>
                    <button 
                      onClick={async () => {
                        const initialBarbers = [
                          { name: "Mestre Carlos", active: true },
                          { name: "Júnior Cortes", active: true },
                          { name: "Bruno Navalha", active: true }
                        ];
                        for (const b of initialBarbers) {
                          await addDoc(collection(db, 'barbers'), b);
                        }
                        loadData();
                      }}
                      className="text-gold text-xs font-bold tracking-widest border border-gold/30 px-4 py-2 hover:bg-gold hover:text-black transition-all"
                    >
                      GERAR EQUIPE INICIAL
                    </button>
                  </div>
                )}

                <div className="grid md:grid-cols-3 gap-6">
                  {barbers.map((barber) => (
                    <div key={barber.id} className="glass-card text-center group">
                      <div className="w-20 h-20 bg-white/5 border border-white/10 rounded-full mx-auto mb-4 flex items-center justify-center">
                        <User className="text-gold w-10 h-10 group-hover:scale-110 transition-transform" />
                      </div>
                      <p className="font-bold text-lg">{barber.name}</p>
                      <p className="text-sm text-white/40 mb-6">{barber.active ? 'Ativo' : 'Inativo'}</p>
                      <button 
                         onClick={async () => {
                          if (confirm('Deseja excluir este barbeiro?')) {
                             await deleteDoc(doc(db, 'barbers', barber.id));
                             loadData();
                          }
                        }}
                        className="text-xs font-bold text-red-500/50 hover:text-red-500 transition-colors tracking-widest"
                      >
                        REMOVER
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'stats' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <h3 className="text-2xl font-display italic mb-8">Visão <span className="text-gold">Geral</span></h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="glass-card flex items-center gap-6">
                    <div className="w-14 h-14 bg-gold/10 flex items-center justify-center text-gold">
                       <Calendar className="w-8 h-8" />
                    </div>
                    <div>
                      <p className="text-white/40 text-xs font-bold uppercase tracking-widest">Total Reservas</p>
                      <p className="text-4xl font-display italic mt-1">{appointments.length}</p>
                    </div>
                  </div>
                  <div className="glass-card flex items-center gap-6">
                    <div className="w-14 h-14 bg-gold/10 flex items-center justify-center text-gold">
                       <Check className="w-8 h-8" />
                    </div>
                    <div>
                      <p className="text-white/40 text-xs font-bold uppercase tracking-widest">Confirmadas</p>
                      <p className="text-4xl font-display italic mt-1">{appointments.filter(a => a.status === 'confirmed').length}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function AddServiceForm({ onClose, onSaved }: { onClose: () => void, onSaved: () => void }) {
  const [data, setData] = useState({ name: '', price: '', duration: '', description: '', imageUrl: '' });
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("A imagem deve ter no máximo 2MB.");
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      setData({ ...data, imageUrl: reader.result as string });
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const save = async () => {
    if (!data.name || !data.price || !data.duration) {
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    await addDoc(collection(db, 'services'), {
      ...data,
      price: parseFloat(data.price),
      duration: parseInt(data.duration),
      active: true
    });
    onSaved();
  };

  return (
    <div className="glass-card mb-8 border-gold/30 gold-gradient">
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div className="space-y-4">
          <input 
            placeholder="Nome do Serviço"
            className="w-full bg-black/50 border border-white/10 p-3 outline-none focus:border-gold"
            value={data.name}
            onChange={(e) => setData({...data, name: e.target.value})}
          />
          <div className="grid grid-cols-2 gap-4">
            <input 
              placeholder="Preço (ex: 50)"
              type="number"
              className="bg-black/50 border border-white/10 p-3 outline-none focus:border-gold"
              value={data.price}
              onChange={(e) => setData({...data, price: e.target.value})}
            />
            <input 
              placeholder="Duração (min)"
              type="number"
              className="bg-black/50 border border-white/10 p-3 outline-none focus:border-gold"
              value={data.duration}
              onChange={(e) => setData({...data, duration: e.target.value})}
            />
          </div>
          <textarea 
            placeholder="Descrição"
            rows={3}
            className="w-full bg-black/50 border border-white/10 p-3 outline-none focus:border-gold"
            value={data.description}
            onChange={(e) => setData({...data, description: e.target.value})}
          />
        </div>

        <div className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 p-6 relative group hover:border-gold/50 transition-colors">
          {data.imageUrl ? (
            <div className="relative w-full h-40">
              <img src={data.imageUrl} className="w-full h-full object-cover rounded-sm grayscale" />
              <button 
                onClick={() => setData({ ...data, imageUrl: '' })}
                className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              <input 
                type="file" 
                accept="image/*" 
                className="absolute inset-0 opacity-0 cursor-pointer"
                onChange={handleFileChange}
                disabled={isUploading}
              />
              <Upload className={cn("w-8 h-8 mb-2 text-white/20 group-hover:text-gold transition-colors", isUploading && "animate-bounce")} />
              <p className="text-xs text-white/40 uppercase font-bold tracking-widest">{isUploading ? 'CARREGANDO...' : 'UPLOAD DE IMAGEM'}</p>
            </>
          )}
        </div>
      </div>
      <div className="flex gap-4">
        <button onClick={save} className="btn-primary py-2 px-6 text-sm">SALVAR SERVIÇO</button>
        <button onClick={onClose} className="px-6 py-2 border border-white/10 text-xs font-bold tracking-widest uppercase">CANCELAR</button>
      </div>
    </div>
  );
}

function AddBarberForm({ onClose, onSaved }: { onClose: () => void, onSaved: () => void }) {
  const [name, setName] = useState('');

  const save = async () => {
    await addDoc(collection(db, 'barbers'), {
      name,
      active: true
    });
    onSaved();
  };

  return (
    <div className="glass-card mb-8 border-gold/30 gold-gradient">
      <div className="flex gap-4 mb-6">
        <input 
          placeholder="Nome do Profissional"
          className="flex-1 bg-black/50 border border-white/10 p-3 outline-none focus:border-gold"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="flex gap-4">
        <button onClick={save} className="btn-primary py-2 px-6 text-sm">SALVAR BARBEIRO</button>
        <button onClick={onClose} className="px-6 py-2 border border-white/10 text-xs font-bold tracking-widest uppercase">CANCELAR</button>
      </div>
    </div>
  );
}
