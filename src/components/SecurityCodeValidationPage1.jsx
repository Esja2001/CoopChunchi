// src/components/SecurityCodeValidationPage1.jsx - PASO 4: VALIDACIÓN FINAL Y REGISTRO COMPLETO
import React, { useState, useEffect, useRef } from 'react';
import apiService from '../services/apiService.js';
import backgroundImage from "/public/assets/images/onu.jpg";

const backgroundStyle = {
  backgroundImage: `linear-gradient(135deg, rgba(15, 23, 42, 0.92) 0%, rgba(30, 41, 59, 0.88) 50%, rgba(51, 65, 85, 0.92) 100%), url(${backgroundImage})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
  backgroundAttachment: "fixed",
};

const SecurityCodeValidationPage1 = ({ registrationData, onSuccess, onBack }) => {
  const [currentStep, setCurrentStep] = useState('request'); // 'request' | 'validate' | 'completing'
  const [securityCode, setSecurityCode] = useState('');
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  const [idemsg, setIdemsg] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [isAnimated, setIsAnimated] = useState(false);

  const inputRefs = useRef([]);
  const countdownRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsAnimated(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (countdown > 0) {
      countdownRef.current = setTimeout(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
    }
    
    return () => {
      if (countdownRef.current) {
        clearTimeout(countdownRef.current);
      }
    };
  }, [countdown]);

  const handleRequestCode = async () => {
    console.log('📨 [CODE-VALIDATION] Solicitando código de seguridad');
    
    setIsLoading(true);
    setAlert({ message: 'Enviando código de seguridad...', type: 'info' });

    try {
      const result = await apiService.requestSecurityCodeForUserRegistration(registrationData.cedula);
      
      if (result.success) {
        console.log('✅ [CODE-VALIDATION] Código solicitado exitosamente');
        
        setIdemsg(result.data.idemsg);
        setCurrentStep('validate');
              setCountdown(120); // Reiniciar contador a 2 minutos
        setAlert({ 
          message: 'Código de seguridad enviado a su teléfono registrado. Ingrese el código recibido.', 
          type: 'success' 
        });
        
        setTimeout(() => inputRefs.current[0]?.focus(), 500);
      } else {
        console.error('❌ [CODE-VALIDATION] Error solicitando código:', result.error);
        setAlert({ message: result.error.message, type: 'error' });
      }
    } catch (error) {
      console.error('💥 [CODE-VALIDATION] Error inesperado:', error);
      setAlert({ message: 'Error al enviar el código de seguridad', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleValidateCode = async (e) => {
    e.preventDefault();
    
    console.log('🔐 [CODE-VALIDATION] Validando código de seguridad');
    
    if (securityCode.trim().length < 6) {
      setErrors({ code: 'El código debe tener 6 dígitos' });
      setAlert({ message: 'Código de seguridad inválido', type: 'error' });
      return;
    }

    setIsLoading(true);
    setCurrentStep('completing');
    setAlert({ message: 'Validando código y completando registro...', type: 'info' });

    try {
      // Paso 1: Validar el código de seguridad
      console.log('🔐 [CODE-VALIDATION] Validando código...');
      const codeValidation = await apiService.validateSecurityCodeForUserRegistration(
        registrationData.cedula,
        idemsg,
        securityCode.trim()
      );

      if (!codeValidation.success) {
        throw new Error(codeValidation.error.message);
      }

      console.log('✅ [CODE-VALIDATION] Código validado correctamente');
      setAlert({ message: 'Código válido. Completando registro de usuario...', type: 'info' });

      // Paso 2: Ejecutar el registro completo (preguntas + usuario)
      console.log('👤 [CODE-VALIDATION] Ejecutando registro completo...');
      
      const completeRegistrationData = {
        cedula: registrationData.cedula,
        username: registrationData.username,
        password: registrationData.password,
        selectedQuestions: registrationData.selectedQuestions,
        idemsg: idemsg,
        securityCode: securityCode.trim()
      };

      const registrationResult = await apiService.completeUserRegistration(completeRegistrationData);

      if (registrationResult.success) {
        console.log('🎉 [CODE-VALIDATION] ¡Registro completo exitoso!');
        setAlert({ message: '¡Registro completado exitosamente!', type: 'success' });
        
        setTimeout(() => {
          if (onSuccess) {
            onSuccess({
              username: registrationData.username,
              message: registrationResult.message
            });
          }
        }, 2000);
      } else {
        throw new Error(registrationResult.error.message);
      }

    } catch (error) {
      console.error('💥 [CODE-VALIDATION] Error en registro:', error);
      
      let errorMessage = error.message;
      if (errorMessage.includes('código') || errorMessage.includes('CODE')) {
        setCurrentStep('validate');
        setErrors({ code: 'Código incorrecto o expirado' });
        setOtpCode(['', '', '', '', '', '']);
        setSecurityCode('');
        setTimeout(() => inputRefs.current[0]?.focus(), 100);
      } else {
        errorMessage = 'Error al completar el registro. Intente nuevamente o contacte soporte.';
      }
      
      setAlert({ message: errorMessage, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (index, value) => {
    if (value && !/^\d$/.test(value)) return;

    const newOtpCode = [...otpCode];
    newOtpCode[index] = value;
    setOtpCode(newOtpCode);
    
    const fullCode = newOtpCode.join('');
    setSecurityCode(fullCode);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (errors.code) {
      setErrors(prev => ({ ...prev, code: '' }));
    }
    if (alert && alert.type === 'error') {
      setAlert(null);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpCode[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text');
    const numbers = pasteData.replace(/\D/g, '').slice(0, 6);
    
    if (numbers.length > 0) {
      const newOtpCode = Array(6).fill('');
      for (let i = 0; i < numbers.length; i++) {
        newOtpCode[i] = numbers[i];
      }
      setOtpCode(newOtpCode);
      setSecurityCode(newOtpCode.join(''));
      
      const focusIndex = Math.min(numbers.length, 5);
      inputRefs.current[focusIndex]?.focus();
    }
  };

  const handleResendCode = async () => {
    if (countdown > 0) return;
    
    console.log('🔄 [CODE-VALIDATION] Reenviando código de seguridad');
    setSecurityCode('');
    setOtpCode(['', '', '', '', '', '']);
    setErrors({});
    setCountdown(120); // Reiniciar contador
    setAlert(null);
    await handleRequestCode();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const commonUIWrapper = (content, showBackButton = true) => (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" style={backgroundStyle}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 rounded-full blur-3xl animate-pulse" style={{ backgroundColor: 'rgba(20,83,45,0.1)' }}></div>
        <div className="absolute bottom-20 right-10 w-40 h-40 rounded-full blur-3xl animate-pulse" style={{ backgroundColor: 'rgba(22,101,52,0.08)', animationDelay: "2s" }}></div>
      </div>
      <div className="min-h-screen flex items-center justify-center p-6 relative z-10">
        <div className={`w-full max-w-md transition-all duration-1000 ${isAnimated ? 'transform translate-y-0 opacity-100' : 'transform translate-y-8 opacity-0'}`}>
          {showBackButton && (
            <div className="mb-6">
              <button
                onClick={onBack}
                disabled={isLoading}
                className="flex items-center space-x-2 text-white/80 hover:text-white transition-colors duration-200"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z"/></svg>
                <span>Regresar</span>
              </button>
            </div>
          )}
          {content}
        </div>
      </div>
    </div>
  );

  const alertUI = alert && (
    <div className="mb-6">
      <div className={`p-4 rounded-lg border transition-all duration-300 ${
        alert.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 
        alert.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' :
        'bg-emerald-50 border-emerald-200 text-emerald-800'
      }`}>
        <div className="flex items-center">
          <div className={`w-6 h-6 rounded-lg flex items-center justify-center mr-2 ${
            alert.type === 'success' ? 'bg-emerald-100' : 
            alert.type === 'error' ? 'bg-red-100' : 'bg-emerald-100'
          }`}>
            <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
              {alert.type === 'success' ? <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/> :
               alert.type === 'error' ? <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/> :
               <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>}
            </svg>
          </div>
          <span className="text-sm font-semibold">{alert.message}</span>
        </div>
      </div>
    </div>
  );

  // PASO 1: SOLICITAR CÓDIGO
  if (currentStep === 'request') {
    const requestContent = (
      <div>
        {/* Progress indicator - Breadcrumbs */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            {[1, 2, 3, 4].map((step, index) => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  step === 4
                    ? 'text-white shadow-lg'
                    : step < 4
                      ? 'text-white'
                      : 'bg-white/20 text-white/60'
                }`} style={{
                  backgroundColor: step === 4 ? '#14532D' : 
                                 step < 4 ? '#22c55e' : undefined,
                  boxShadow: step === 4 ? '0 4px 14px 0 rgba(20, 83, 45, 0.3)' : undefined
                }}>
                  {step < 4 ? (
                    <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                    </svg>
                  ) : (
                    step
                  )}
                </div>
                {index < 3 && (
                  <div className={`w-12 h-0.5 mx-2 transition-all duration-300`} style={{
                    backgroundColor: index < 3 ? '#22c55e' : 'rgba(255,255,255,0.2)'
                  }}></div>
                )}
              </div>
            ))}
          </div>
        </div>
        
        <div className="backdrop-blur-xl bg-white/95 rounded-2xl p-6 shadow-2xl border border-white/50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-0.5" style={{ background: 'linear-gradient(to right, #14532D, #22c55e, #16a34a)' }}></div>
        <div className="text-center mb-6 relative z-10">
          <div className="w-24 h-24 mx-auto mb-4"><img src="/assets/images/isocoaclasnaves.png" alt="Logo" className="w-full h-full object-contain" /></div>
          <h2 className="text-2xl font-bold text-slate-800 mb-1">Validación Final</h2>
          <div className="w-12 h-0.5 rounded-full mx-auto mb-2" style={{ background: 'linear-gradient(to right, #14532D, #22c55e)' }}></div>
          <p className="text-slate-600 text-xs font-medium">Paso 4 de 4: Confirmar su identidad</p>
        </div>
        
        {alertUI}

        <div className="bg-emerald-50 rounded-xl p-6 border border-emerald-200 mb-6">
          <h3 className="text-emerald-900 font-bold mb-3 flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20" style={{ color: '#14532D' }}><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/></svg>
            Verificación de Seguridad
          </h3>
          <div className="text-emerald-800 text-sm space-y-2 font-medium">
            <p>Para completar su registro, se enviará un código de seguridad a su teléfono para confirmar su identidad.</p>
          </div>
        </div>

        <div className="bg-slate-50/90 rounded-xl p-4 border border-slate-200/70 mb-6">
          <h4 className="text-slate-900 font-bold text-sm mb-2">Resumen del Registro:</h4>
          <div className="text-slate-800 text-sm space-y-1 font-medium">
            <p>• Cédula: {registrationData.cedula}</p>
            <p>• Usuario: {registrationData.username}</p>
            <p>• Preguntas de seguridad: {registrationData.selectedQuestions?.length || 0} configuradas</p>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleRequestCode}
            disabled={isLoading}
            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-lg text-white focus:outline-none transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100 shadow-lg hover:shadow-xl disabled:opacity-75 disabled:cursor-not-allowed"
            style={{
              backgroundColor: isLoading ? '#94a3b8' : '#14532D',
              boxShadow: isLoading ? 'none' : '0 4px 14px 0 rgba(20, 83, 45, 0.4)'
            }}
            onMouseEnter={(e) => {
              if (!isLoading) {
                e.target.style.backgroundColor = '#0f3a21';
                e.target.style.boxShadow = '0 6px 20px 0 rgba(20, 83, 45, 0.5)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading) {
                e.target.style.backgroundColor = '#14532D';
                e.target.style.boxShadow = '0 4px 14px 0 rgba(20, 83, 45, 0.4)';
              }
            }}
          >
            {isLoading ? 'ENVIANDO CÓDIGO...' : 'SOLICITAR CÓDIGO DE SEGURIDAD'}
          </button>
        </div>
        </div>
      </div>
    );
    return commonUIWrapper(requestContent);
  }

  // PASO 2: VALIDAR CÓDIGO
  if (currentStep === 'validate') {
    const validateContent = (
      <div>
        {/* Progress indicator - Breadcrumbs */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            {[1, 2, 3, 4].map((step, index) => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  step === 4
                    ? 'text-white shadow-lg'
                    : step < 4
                      ? 'text-white'
                      : 'bg-white/20 text-white/60'
                }`} style={{
                  backgroundColor: step === 4 ? '#14532D' : 
                                 step < 4 ? '#22c55e' : undefined,
                  boxShadow: step === 4 ? '0 4px 14px 0 rgba(20, 83, 45, 0.3)' : undefined
                }}>
                  {step < 4 ? (
                    <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                    </svg>
                  ) : (
                    step
                  )}
                </div>
                {index < 3 && (
                  <div className={`w-12 h-0.5 mx-2 transition-all duration-300`} style={{
                    backgroundColor: index < 3 ? '#22c55e' : 'rgba(255,255,255,0.2)'
                  }}></div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="backdrop-blur-xl bg-white/95 rounded-2xl p-6 shadow-2xl border border-white/50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-0.5" style={{ background: 'linear-gradient(to right, #14532D, #22c55e, #16a34a)' }}></div>
        <div className="text-center mb-6 relative z-10">
          <div className="w-24 h-24 mx-auto mb-4"><img src="/assets/images/isocoaclasnaves.png" alt="Logo" className="w-full h-full object-contain" /></div>
          <h2 className="text-2xl font-bold text-slate-800 mb-1">Código de Seguridad</h2>
          <div className="w-12 h-0.5 rounded-full mx-auto mb-2" style={{ background: 'linear-gradient(to right, #14532D, #22c55e)' }}></div>
          <p className="text-slate-600 text-xs font-medium">Ingrese el código de 6 dígitos enviado a su celular.</p>
        </div>

        {alertUI}

        <form onSubmit={handleValidateCode} className="space-y-6">
          

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700 tracking-wide uppercase">Código de 6 dígitos</label>
            <div className="flex justify-center space-x-3 pt-2">
              {otpCode.map((digit, index) => (
                <input
                  key={index}
                  ref={el => inputRefs.current[index] = el}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleInputChange(index, e.target.value)}
                  onKeyDown={e => handleKeyDown(index, e)}
                  onPaste={handlePaste}
                  className="w-12 h-12 text-center text-xl font-bold bg-white/90 border-2 rounded-xl focus:outline-none transition-all duration-200 hover:border-slate-300/60 backdrop-blur-sm shadow-sm"
                  style={{
                    borderColor: digit ? '#14532D' : 'rgba(226, 232, 240, 0.6)',
                    ...(document.activeElement === inputRefs.current[index] && {
                      boxShadow: '0 0 0 2px rgba(20, 83, 45, 0.2)'
                    })
                  }}
                  disabled={isLoading}
                />
              ))}
            </div>
            {errors.code && <p className="text-red-700 text-xs mt-2 font-medium text-center">{errors.code}</p>}
          </div>

          <div className="space-y-3 pt-1">
            <button
              type="submit"
              disabled={isLoading || securityCode.length !== 6}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-lg text-white focus:outline-none transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100 shadow-lg hover:shadow-xl disabled:opacity-75 disabled:cursor-not-allowed"
              style={{
                backgroundColor: (isLoading || securityCode.length !== 6) ? '#94a3b8' : '#14532D',
                boxShadow: (isLoading || securityCode.length !== 6) ? 'none' : '0 4px 14px 0 rgba(20, 83, 45, 0.4)'
              }}
              onMouseEnter={(e) => {
                if (!isLoading && securityCode.length === 6) {
                  e.target.style.backgroundColor = '#0f3a21';
                  e.target.style.boxShadow = '0 6px 20px 0 rgba(20, 83, 45, 0.5)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isLoading && securityCode.length === 6) {
                  e.target.style.backgroundColor = '#14532D';
                  e.target.style.boxShadow = '0 4px 14px 0 rgba(20, 83, 45, 0.4)';
                }
              }}
            >
              {isLoading ? 'PROCESANDO...' : 'COMPLETAR REGISTRO'}
            </button>
            {countdown > 0 ? (
              <div className="w-full flex justify-center py-2 px-4 bg-slate-100/80 rounded-lg backdrop-blur-sm">
                <span className="text-xs font-semibold text-slate-600">
                  Reenviar código en {formatTime(countdown)}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleResendCode}
                disabled={isLoading}
                className="w-full flex justify-center py-2 px-4 text-xs font-semibold transition-colors duration-200 hover:underline decoration-2 underline-offset-2"
                style={{ color: isLoading ? '#94a3b8' : '#14532D' }}
              >
                Reenviar código
              </button>
            )}
          </div>
        </form>
        </div>
      </div>
    );
    return commonUIWrapper(validateContent);
  }

  // PASO 3: COMPLETANDO REGISTRO
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" style={backgroundStyle}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 rounded-full animate-pulse" style={{ backgroundColor: 'rgba(20,83,45,0.1)' }}></div>
        <div className="absolute bottom-1/4 left-1/4 w-20 h-20 rounded-full animate-pulse" style={{ backgroundColor: 'rgba(22,101,52,0.12)', animationDelay: '4s' }}></div>
      </div>

      <div className="min-h-screen flex items-center justify-center p-8 relative z-10">
        <div className="w-full max-w-md text-center">
          <div className="mb-8">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce" style={{ backgroundColor: 'rgba(20,83,45,0.2)' }}>
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: '#22c55e' }}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Procesando Registro</h2>
            <p className="text-white/80 text-sm">Guardando sus datos de forma segura...</p>
          </div>

          {alertUI}

          <div className="flex justify-center mb-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
          </div>

          <div className="bg-white/10 rounded-xl p-6 border border-white/20">
            <div className="space-y-3">
              <div className="flex items-center text-sm text-white/80">
                <div className="w-4 h-4 rounded-full mr-3" style={{ backgroundColor: '#22c55e' }}></div>
                Código de seguridad validado
              </div>
              <div className="flex items-center text-sm text-white/80">
                <div className="w-4 h-4 bg-green-500 rounded-full mr-3 animate-pulse"></div>
                Guardando credenciales y preguntas...
              </div>
              <div className="flex items-center text-sm text-white/60">
                <div className="w-4 h-4 bg-white/20 rounded-full mr-3"></div>
                Finalizando configuración...
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityCodeValidationPage1;