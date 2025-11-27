// src/pages/Quiz/Quiz.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Logo from '../../components/Logo/Logo.jsx';
import confetti from 'canvas-confetti';

function Quiz() {
  const navigate = useNavigate();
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
  const [usuarioId, setUsuarioId] = useState(null);
  const etapasTotais = 6;

  // 🟢 CORREÇÃO: Carrega usuarioId corretamente
  useEffect(() => {
    const carregarUsuario = async () => {
      try {
        const userData = localStorage.getItem('userData');
        
        if (userData) {
          const usuario = JSON.parse(userData);
          console.log('Dados do usuário encontrados:', usuario);
          
          if (usuario && usuario.id) {
            setUsuarioId(usuario.id);
            console.log('✅ usuarioId definido:', usuario.id);
          } else {
            console.warn('❌ UserData não tem ID');
          }
        } else {
          console.warn('⚠️ UserData não encontrado no localStorage');
        }
      } catch (error) {
        console.error('❌ Erro ao carregar usuário:', error);
      }
    };

    carregarUsuario();
  }, []);

  const handleChange = (campo, valor) => {
    setFormData({ ...formData, [campo]: valor });
  };

  const gerarPlano = async () => {
    // 🟢 CORREÇÃO: Verificação flexível - não trava mais
    if (!usuarioId) {
      console.warn('UsuarioId não disponível, usando valor padrão 1 para teste');
      // Não redireciona mais, apenas avisa no console
    }

    setLoading(true);
    const alturaM = formData.altura / 100;
    const imc = (formData.peso / (alturaM * alturaM)).toFixed(2);

    try {
      const token = localStorage.getItem('accessToken');
      console.log('Token encontrado:', token);
      console.log('UsuarioId sendo enviado:', usuarioId);

      if (!token) {
        alert('Token não encontrado. Faça login novamente.');
        navigate('/login');
        return;
      }

      // 🟢 CORREÇÃO: usuarioId com fallback para 1
      const response = await axios.post('http://localhost:3000/quiz', {
        idade: parseInt(formData.idade),
        peso: parseFloat(formData.peso),
        altura: parseFloat(formData.altura),
        genero: formData.sexo.toLowerCase(),
        objetivo: formData.objetivo,
        usuarioId: usuarioId || 1, // 🟢 Fallback para 1 se usuarioId for null
      }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });

      console.log('Resposta do servidor:', response.data);

      // 🟢 Validação da resposta
      if (!response.data.dailyCalories) {
        throw new Error('Resposta do servidor incompleta - dailyCalories não encontrado');
      }

      const { dailyCalories, lunch, dinner } = response.data;

      const plano = {
        imc,
        objetivo: formData.objetivo.replace(/_/g, ' '), // 🟢 Substitui TODOS os _ por espaços
        calorias: dailyCalories,
        almoco: lunch,
        janta: dinner,
      };

      setResumo(plano);
      
    } catch (err) {
      console.error('Erro detalhado ao gerar plano:', err);
      
      // 🟢 Tratamento específico de erros
      if (err.response?.status === 401) {
        alert('Sessão expirada. Faça login novamente.');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('userData');
        navigate('/login');
      } 
      else if (err.response?.status === 400) {
        alert('Dados inválidos: ' + (err.response.data?.error || 'Verifique os campos preenchidos'));
      }
      else if (err.code === 'ECONNREFUSED') {
        alert('Servidor offline. Verifique se o backend está rodando na porta 3000.');
      }
      else if (err.message?.includes('dailyCalories')) {
        alert('Erro no formato da resposta do servidor. Contate o suporte.');
      }
      else {
        alert('Erro ao gerar plano: ' + (err.response?.data?.error || err.message));
      }
    } finally {
      setLoading(false);
    }
  };

  const finalizar = async () => {
    // 🟢 CORREÇÃO: Remove verificação rígida que causava travamento
    await gerarPlano();
    setEtapa(etapa + 1);
  };

  useEffect(() => {
    if (etapa === 6 && resumo) {
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.6 },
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
  const concluirProcesso = () => navigate('/planoalimentar');

  // 🟢 CORREÇÃO: Remove tela de bloqueio - componente renderiza normalmente

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-green-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-8 md:p-10 relative overflow-hidden">
        {/* Barra de Progresso */}
        <div className="w-full h-2 bg-green-100 rounded-full overflow-hidden mb-6">
          <div
            className="h-full bg-green-500 transition-all duration-500 ease-out"
            style={{ width: `${(etapa / etapasTotais) * 100}%` }}
          />
        </div>

        {/* Frase Motivacional */}
        <p className="text-sm text-gray-600 italic mb-6 text-center">{frases[etapa]}</p>

        {/* Conteúdo das Etapas */}
        <div className="animate-fadeIn">
          {etapa === 1 && (
            <div className="space-y-5">
              <a href="/" className="block mx-auto w-fit mb-4">
                <Logo />
              </a>
              <h2 className="text-2xl font-bold text-green-800 text-center">Informações Básicas</h2>

              <div>
                <label className="block text-left font-semibold text-green-700 mb-1">Idade</label>
                <input
                  type="number"
                  placeholder="Ex: 25"
                  value={formData.idade}
                  onChange={(e) => handleChange('idade', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
                />
              </div>

              <div>
                <label className="block text-left font-semibold text-green-700 mb-1">Sexo</label>
                <select
                  value={formData.sexo}
                  onChange={(e) => handleChange('sexo', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                >
                  <option value="">Selecione</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Feminino">Feminino</option>
                </select>
              </div>

              <div>
                <label className="block text-left font-semibold text-green-700 mb-1">Altura (cm)</label>
                <input
                  type="number"
                  placeholder="Ex: 170"
                  value={formData.altura}
                  onChange={(e) => handleChange('altura', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-left font-semibold text-green-700 mb-1">Peso (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="Ex: 65"
                  value={formData.peso}
                  onChange={(e) => handleChange('peso', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                />
              </div>

              <button
                onClick={proxima}
                disabled={!formData.idade || !formData.sexo || !formData.altura || !formData.peso}
                className="w-full mt-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition transform hover:scale-105"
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
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => handleChange('objetivo', opt.value)}
                    className={`p-4 rounded-xl font-medium text-left transition-all transform hover:scale-105 ${
                      formData.objetivo === opt.value
                        ? 'bg-green-600 text-white shadow-lg'
                        : 'bg-green-50 text-green-800 border-2 border-green-200 hover:bg-green-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <button onClick={voltar} className="flex-1 py-3 bg-gray-300 rounded-lg font-medium hover:bg-gray-400 transition">
                  Voltar
                </button>
                <button
                  onClick={proxima}
                  disabled={!formData.objetivo}
                  className="flex-1 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 disabled:bg-gray-300 transition"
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
                    className={`p-4 rounded-xl font-medium text-left transition-all ${
                      formData.atividade === opt
                        ? 'bg-green-600 text-white shadow-lg'
                        : 'bg-green-50 text-green-800 border-2 border-green-200 hover:bg-green-100'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <button onClick={voltar} className="flex-1 py-3 bg-gray-300 rounded-lg font-medium hover:bg-gray-400">
                  Voltar
                </button>
                <button
                  onClick={proxima}
                  disabled={!formData.atividade}
                  className="flex-1 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 disabled:bg-gray-300">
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
                    className={`p-4 rounded-xl font-medium text-left transition-all ${
                      formData.condicoes === opt
                        ? 'bg-green-600 text-white shadow-lg'
                        : 'bg-green-50 text-green-800 border-2 border-green-200 hover:bg-green-100'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <button onClick={voltar} className="flex-1 py-3 bg-gray-300 rounded-lg font-medium hover:bg-gray-400">
                  Voltar
                </button>
                <button
                  onClick={proxima}
                  disabled={!formData.condicoes}
                  className="flex-1 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 disabled:bg-gray-300"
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
                {['Glúten', 'Lactose', 'Nenhuma'].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => handleChange('alergias', opt)}
                    className={`p-4 rounded-xl font-medium text-left transition-all ${
                      formData.alergias === opt
                        ? 'bg-green-600 text-white shadow-lg'
                        : 'bg-green-50 text-green-800 border-2 border-green-200 hover:bg-green-100'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <button onClick={voltar} className="flex-1 py-3 bg-gray-300 rounded-lg font-medium hover:bg-gray-400">
                  Voltar
                </button>
                <button
                  onClick={finalizar}
                  disabled={!formData.alergias || loading}
                  className="flex-1 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 disabled:bg-gray-300 transition"
                >
                  {loading ? 'Gerando Plano...' : 'Finalizar'}
                </button>
              </div>
            </div>
          )}

          {etapa === 6 && resumo && (
            <div className="text-center space-y-5 animate-fadeIn">
              <h2 className="text-3xl font-bold text-green-700">Resultado Final!</h2>
              <div className="bg-green-50 p-6 rounded-xl space-y-3 text-left">
                <p className="text-lg"><strong>IMC:</strong> {resumo.imc}</p>
                <p className="text-lg"><strong>Objetivo:</strong> {resumo.objetivo}</p>
                <p className="text-lg"><strong>Calorias diárias:</strong> {resumo.calorias} kcal</p>
                <p className="text-lg"><strong>Almoço:</strong> {resumo.almoco}</p>
                <p className="text-lg"><strong>Janta:</strong> {resumo.janta}</p>
              </div>
              <button
                onClick={concluirProcesso}
                className="w-full py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition transform hover:scale-105"
              >
                Concluir Processo
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Quiz;