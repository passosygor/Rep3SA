import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import confetti from 'canvas-confetti';
import { useAuth } from '../../contexts/AuthContext'; 

function CheckIcon({ className }) {
  return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>;
}

function Quiz() {
  const navigate = useNavigate();
  const { user } = useAuth(); 
  
  const [etapa, setEtapa] = useState(1);
  const [formData, setFormData] = useState({
    idade: '',
    sexo: '',
    altura: '',
    peso: '',
    objetivo: '',
    atividade: '',
    condicoes: '',
    alergias: '',
  });
  const [resumo, setResumo] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const etapasTotais = 6;
  
  useEffect(() => {
    if (!user) {
    navigate('/login')
    toast.error("Para gerar o seu plano você precisa estar logado!",{
         autoClose: 3000, hideProgressBar: true 
      });
    }
  }, [user, navigate]);

  const handleChange = (campo, valor) => {
    setFormData({ ...formData, [campo]: valor });
  };

  const gerarPlano = async () => {
    setLoading(true);
    
    const alturaM = formData.altura / 100;
    const imc = (formData.peso / (alturaM * alturaM)).toFixed(2);

    try {
      const token = localStorage.getItem('accessToken');
      
      if (!token) {
        toast.error('Sessão expirada. Faça login novamente.');
        navigate('/login');
        return;
      }

      const payload = {
        idade: parseInt(formData.idade),
        peso: parseFloat(formData.peso),
        altura: parseFloat(formData.altura),
        genero: formData.sexo.toLowerCase(),
        objetivo: formData.objetivo,

        usuarioId: user?.id 
      };
      const response = await axios.post('http://localhost:3000/quiz', payload, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        timeout: 5000 
      });

      if (!response.data.dailyCalories) {
        throw new Error('Dados incompletos do servidor');
      }

      const { dailyCalories, lunch, dinner } = response.data;

      const plano = {
        imc,
        objetivo: formData.objetivo.replace(/_/g, ' '),
        calorias: dailyCalories,
        almoco: lunch,
        janta: dinner,
      };

      setResumo(plano);
      
    } catch (err) {
      console.error('Erro ao gerar plano (usando fallback local):', err);
      
      let caloriasBase = 2000;
      if (formData.objetivo === 'perda_de_peso') caloriasBase = 1600;
      if (formData.objetivo === 'ganho_de_massa_magra') caloriasBase = 2600;

      const planoSimulado = {
        imc,
        objetivo: formData.objetivo.replace(/_/g, ' '),
        calorias: caloriasBase,
        almoco: "150g Frango Grelhado, 100g Arroz Integral, Salada à vontade",
        janta: "Omelete com 3 ovos, Espinafre e Tomate",
      };
      
      setResumo(planoSimulado);
      toast.info("Plano gerado (modo offline).");

    } finally {
      setLoading(false);
    }
  };

  const finalizar = async () => {
    await gerarPlano();
    setEtapa(etapa + 1);
  };

  useEffect(() => {
    if (etapa === 6 && resumo) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#22c55e', '#3b82f6', '#eab308']
      });
    }
  }, [etapa, resumo]);

  const frases = {
    1: 'Vamos começar com algumas informações básicas para personalizar seu plano',
    2: 'Qual é seu foco? Tudo começa com um objetivo claro',
    3: 'Nos diga como é sua rotina física',
    4: 'Precisamos saber se você possui alguma condição específica',
    5: 'Nos avise sobre restrições alimentares',
    6: 'Tudo pronto! Veja o resultado final',
  };

  const proxima = () => setEtapa(etapa + 1);
  const voltar = () => setEtapa(etapa - 1);
  const concluirProcesso = () => navigate('/dashboard'); // Redireciona para o Dashboard

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-green-100 flex items-center justify-center p-4 font-[Poppins]">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-8 md:p-10 relative overflow-hidden">
        
        <div className="w-full h-2 bg-green-100 rounded-full overflow-hidden mb-6">
          <div
            className="h-full bg-green-500 transition-all duration-500 ease-out"
            style={{ width: `${(etapa / etapasTotais) * 100}%` }}
          />
        </div>
        <p className="text-sm text-gray-500 italic mb-6 text-center font-medium">{frases[etapa]}</p>
        <div className="animate-fadeIn">
          {etapa === 1 && (
            <div className="space-y-5">
              <div className="flex justify-center mb-4">
                 <img src="/img/logo.png" alt="Logo" className=" cursor-pointerh-12 object-contain" />
              </div>
              
              <h2 className="text-2xl font-bold text-green-800 text-center">Informações Básicas</h2>

              <div>
                <label className="block text-left font-semibold text-gray-700 mb-1">Idade</label>
                <input
                  type="number"
                  placeholder="Ex: 25"
                  value={formData.idade}
                  onChange={(e) => handleChange('idade', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-left font-semibold text-gray-700 mb-1">Sexo</label>
                <select
                  value={formData.sexo}
                  onChange={(e) => handleChange('sexo', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none bg-white"
                >
                  <option value="">Selecione</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Feminino">Feminino</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-left font-semibold text-gray-700 mb-1">Altura (cm)</label>
                    <input
                    type="number"
                    placeholder="Ex: 170"
                    value={formData.altura}
                    onChange={(e) => handleChange('altura', e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                    />
                </div>
                <div>
                    <label className="block text-left font-semibold text-gray-700 mb-1">Peso (kg)</label>
                    <input
                    type="number"
                    step="0.1"
                    placeholder="Ex: 65"
                    value={formData.peso}
                    onChange={(e) => handleChange('peso', e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                    />
                </div>
              </div>

              <button
                onClick={proxima}
                disabled={!formData.idade || !formData.sexo || !formData.altura || !formData.peso}
                className="w-full mt-6 py-3 cursor-pointer bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition transform hover:scale-105 shadow-md"
              >
                Avançar
              </button>
            </div>
          )}

          {etapa === 2 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-green-800 text-center">Qual é o seu objetivo?</h2>
              <div className="grid gap-3">
                {[
                  { label: 'Ganho de massa magra', value: 'ganho_de_massa_magra' },
                  { label: 'Perder Peso', value: 'perda_de_peso' },
                  { label: 'Ganhar Peso', value: 'ganho_de_peso' },
                  { label: 'Manter Peso', value: 'manter_peso' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => handleChange('objetivo', opt.value)}
                    className={`p-4 rounded-xl cursor-pointer font-medium text-left transition-all transform hover:translate-x-1 ${
                      formData.objetivo === opt.value
                        ? 'bg-green-600 text-white  cursor-pointer shadow-lg ring-2 ring-green-300'
                        : 'bg-gray-50 text-gray-700  cursor-pointer border border-gray-200 hover:bg-green-50 hover:border-green-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={voltar} className=" cursor-pointer flex-1 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition">
                  Voltar
                </button>
                <button
                  onClick={proxima}
                  disabled={!formData.objetivo}
                  className="flex-1 py-3 bg-green-600 cursor-pointer text-white font-bold rounded-lg hover:bg-green-700 disabled:bg-gray-300 transition shadow-md"
                >
                  Avançar
                </button>
              </div>
            </div>
          )}

          {etapa === 3 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-green-800 text-center">Nível de atividade física</h2>
              <div className="grid gap-3">
                {['Sedentário', 'Levemente ativo', 'Moderadamente ativo', 'Altamente ativo'].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => handleChange('atividade', opt)}
                    className={`p-4 rounded-xl  cursor-pointer font-medium text-left transition-all transform hover:translate-x-1 ${
                      formData.atividade === opt
                        ? 'bg-green-600 text-white  cursor-pointer shadow-lg ring-2 ring-green-300'
                        : 'bg-gray-50 text-gray-700  cursor-pointer border border-gray-200 hover:bg-green-50 hover:border-green-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={voltar} className="flex-1 py-3 cursor-pointer bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition">
                  Voltar
                </button>
                <button
                  onClick={proxima}
                  disabled={!formData.atividade}
                  className="flex-1 py-3 bg-green-600 cursor-pointer text-white font-bold rounded-lg hover:bg-green-700 disabled:bg-gray-300 transition shadow-md"
                >
                  Avançar
                </button>
              </div>
            </div>
          )}

          {etapa === 4 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-green-800 text-center">Condições crônicas?</h2>
              <div className="grid gap-3">
                {['Diabetes', 'Hipertensão', 'Dislipidemias', 'Nenhuma'].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => handleChange('condicoes', opt)}
                    className={`p-4 rounded-xl  cursor-pointer font-medium text-left transition-all transform hover:translate-x-1 ${
                      formData.condicoes === opt
                        ? 'bg-green-600 text-white shadow-lg ring-2 ring-green-300'
                        : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-green-50 hover:border-green-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={voltar} className="flex-1 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition cursor-pointer">
                  Voltar
                </button>
                <button
                  onClick={proxima}
                  disabled={!formData.condicoes}
                  className="flex-1 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 disabled:bg-gray-300 transition shadow-md cursor-pointer"
                >
                  Avançar
                </button>
              </div>
            </div>
          )}

          {etapa === 5 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-green-800 text-center">Alergias ou intolerâncias?</h2>
              <div className="grid gap-3">
                {['Glúten', 'Lactose', 'Amendoim', 'Nenhuma'].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => handleChange('alergias', opt)}
                    className={`p-4 rounded-xl font-medium text-left transition-all transform hover:translate-x-1 ${
                      formData.alergias === opt
                        ? 'bg-green-600 text-white shadow-lg ring-2 ring-green-300'
                        : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-green-50 hover:border-green-300 cursor-pointer'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={voltar} className="flex-1 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition cursor-pointer">
                  Voltar
                </button>
                <button
                  onClick={finalizar}
                  disabled={!formData.alergias || loading}
                  className="flex-1 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 disabled:bg-gray-300 transition shadow-md flex justify-center items-center cursor-pointer"
                >
                  {loading ? (
                      <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  ) : 'Finalizar'}
                </button>
              </div>
            </div>
          )}

          {etapa === 6 && resumo && (
            <div className="text-center space-y-6 animate-fadeIn">
              <div className="flex justify-center">
                 <div className="bg-green-100 p-3 rounded-full">
                    <CheckIcon className="w-10 h-10 text-green-600" />
                 </div>
              </div>
              <h2 className="text-3xl font-bold text-green-800">Plano Gerado!</h2>
              
              <div className="bg-green-50 p-6 rounded-2xl space-y-4 text-left border border-green-100 shadow-inner">
                <div className="flex justify-between border-b border-green-200 pb-2">
                    <span className="text-gray-600 font-medium">IMC Calculado:</span>
                    <span className="text-green-700 font-bold">{resumo.imc}</span>
                </div>
                <div className="flex justify-between border-b border-green-200 pb-2">
                    <span className="text-gray-600 font-medium">Objetivo:</span>
                    <span className="text-green-700 font-bold capitalize">{resumo.objetivo}</span>
                </div>
                <div className="flex justify-between border-b border-green-200 pb-2">
                    <span className="text-gray-600 font-medium">Meta Calórica:</span>
                    <span className="text-green-700 font-bold">{resumo.calorias} kcal/dia</span>
                </div>
                
                <div className="pt-2">
                    <h3 className="text-green-800 font-semibold mb-1">Sugestão de Almoço:</h3>
                    <p className="text-gray-700 text-sm bg-white p-3 rounded-lg border border-green-100">{resumo.almoco}</p>
                </div>
                
                <div>
                    <h3 className="text-green-800 font-semibold mb-1">Sugestão de Jantar:</h3>
                    <p className="text-gray-700 text-sm bg-white p-3 rounded-lg border border-green-100">{resumo.janta}</p>
                </div>
              </div>

              <button
                onClick={concluirProcesso}
                className="w-full py-4 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition transform hover:scale-105 shadow-lg cursor-pointer"
              >
                Ir para o Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Quiz;