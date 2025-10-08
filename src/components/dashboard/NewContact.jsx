import React, { useState, useEffect, useRef } from 'react';
import apiService from '../../services/apiService';
import NewContactQuestions from './NewContactQuestions';

// Lista de códigos de país más comunes
const COUNTRY_CODES = [
  { code: '+593', country: 'Ecuador', flag: '🇪🇨' },
  { code: '+1', country: 'Estados Unidos', flag: '🇺🇸' },
  { code: '+57', country: 'Colombia', flag: '🇨🇴' },
  { code: '+51', country: 'Perú', flag: '🇵🇪' },
  { code: '+34', country: 'España', flag: '🇪🇸' },
  { code: '+52', country: 'México', flag: '🇲🇽' },
  { code: '+54', country: 'Argentina', flag: '🇦🇷' },
  { code: '+56', country: 'Chile', flag: '🇨🇱' },
  { code: '+58', country: 'Venezuela', flag: '🇻🇪' },
  { code: '+55', country: 'Brasil', flag: '🇧🇷' },
  { code: '+1-CA', country: 'Canadá', flag: '🇨🇦' }, // Clave única para Canadá
  { code: '+33', country: 'Francia', flag: '🇫🇷' },
  { code: '+49', country: 'Alemania', flag: '🇩🇪' },
  { code: '+39', country: 'Italia', flag: '🇮🇹' },
  { code: '+44', country: 'Reino Unido', flag: '🇬🇧' },
  { code: '+81', country: 'Japón', flag: '🇯🇵' },
  { code: '+86', country: 'China', flag: '🇨🇳' },
  { code: '+91', country: 'India', flag: '🇮🇳' }
];

const NewContact = ({ onBack, onContactCreated, onProceedToTransfer }) => {
  const [currentStep, setCurrentStep] = useState('form'); // 'form', 'questions', 'success'

  const [formData, setFormData] = useState({
    // Datos bancarios
    bankDestination: '',
    accountType: '',
    accountNumber: '',
    // Datos identificación
    identificationType: '',
    identificationNumber: '',
    // Datos personales (se habilitan después)
    beneficiaryName: '',
    email: '',
    phone: '',
    // Nuevo campo para código de país
    countryCode: '+593' // Ecuador por defecto
  });

  // Estados para datos dinámicos de las APIs
  const [banks, setBanks] = useState([]);
  const [accountTypes, setAccountTypes] = useState([]);
  const [identificationTypes, setIdentificationTypes] = useState([]);
  const [bankSearch, setBankSearch] = useState('');
  const [showBankDropdown, setShowBankDropdown] = useState(false);
  const [filteredBanks, setFilteredBanks] = useState([]);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [filteredCountries, setFilteredCountries] = useState(COUNTRY_CODES);
  const [dropdownPosition, setDropdownPosition] = useState('bottom');

  // Refs para el dropdown de país
  const countrySelectorRef = useRef(null);
  const countryDropdownRef = useRef(null);

  // Estados de control
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isValidatingId, setIsValidatingId] = useState(false);
  const [isIdentificationValid, setIsIdentificationValid] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Estados de validación
  const [errors, setErrors] = useState({});
  const [verificationResult, setVerificationResult] = useState(null);
  const [identificationError, setIdentificationError] = useState(''); // Nuevo estado para error de cédula
  
  // Nuevo estado para almacenar datos del contacto creado
  const [createdContactData, setCreatedContactData] = useState(null);

  // Cargar datos iniciales
  useEffect(() => {
    loadInitialData();
  }, []);
  useEffect(() => {
    // Filtrar bancos según búsqueda
    if (bankSearch.trim()) {
      const filtered = banks.filter(bank =>
        bank.name.toLowerCase().includes(bankSearch.toLowerCase()) ||
        bank.code.toLowerCase().includes(bankSearch.toLowerCase())
      );
      setFilteredBanks(filtered);
    } else {
      setFilteredBanks(banks);
    }
  }, [bankSearch, banks]);
  useEffect(() => {
    // Filtrar códigos de país según búsqueda
    if (countrySearch.trim()) {
      const filtered = COUNTRY_CODES.filter(country =>
        country.country.toLowerCase().includes(countrySearch.toLowerCase()) ||
        country.code.includes(countrySearch)
      );
      setFilteredCountries(filtered);
    } else {
      setFilteredCountries(COUNTRY_CODES);
    }
  }, [countrySearch]);

  // Lógica para posicionar el dropdown de país
  useEffect(() => {
    if (showCountryDropdown && countrySelectorRef.current && countryDropdownRef.current) {
      const selectorRect = countrySelectorRef.current.getBoundingClientRect();
      const dropdownHeight = countryDropdownRef.current.offsetHeight;
      const spaceBelow = window.innerHeight - selectorRect.bottom;

      if (spaceBelow < dropdownHeight && selectorRect.top > dropdownHeight) {
        setDropdownPosition('top');
      } else {
        setDropdownPosition('bottom');
      }
    }
  }, [showCountryDropdown]);

  // Agregar useEffect para cerrar dropdowns al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.bank-selector')) {
        setShowBankDropdown(false);
      }
      if (!event.target.closest('.country-selector')) {
        setShowCountryDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadInitialData = async () => {
    try {
      setIsLoadingData(true);
      console.log('🔄 [NEW-CONTACT] Cargando datos desde APIs...');

      // Llamadas paralelas a las 3 APIs
      const [banksResult, accountTypesResult, idTypesResult] = await Promise.all([
        apiService.getFinancialInstitutions(),
        apiService.getAccountTypes(),
        apiService.getIdentificationTypes()
      ]);

      // Procesar bancos
      if (banksResult.success) {
        setBanks(banksResult.data.instituciones);
        console.log('✅ [NEW-CONTACT] Bancos cargados:', banksResult.data.instituciones.length);
      } else {
        console.error('❌ [NEW-CONTACT] Error cargando bancos');
        setBanks([{ id: '1', code: '1', name: 'Error - Banco por defecto' }]);
      }

      // Procesar tipos de cuenta
      if (accountTypesResult.success) {
        setAccountTypes(accountTypesResult.data.tiposCuenta);
        console.log('✅ [NEW-CONTACT] Tipos de cuenta cargados:', accountTypesResult.data.tiposCuenta.length);
      } else {
        console.error('❌ [NEW-CONTACT] Error cargando tipos de cuenta');
        setAccountTypes([{ id: '1', code: '1', name: 'Cuenta de Ahorros' }]);
      }

      // Procesar tipos de identificación
      if (idTypesResult.success) {
        setIdentificationTypes(idTypesResult.data.tiposIdentificacion);
        console.log('✅ [NEW-CONTACT] Tipos de ID cargados:', idTypesResult.data.tiposIdentificacion.length);

        // Seleccionar primer tipo por defecto
        if (idTypesResult.data.tiposIdentificacion.length > 0) {
          setFormData(prev => ({
            ...prev,
            identificationType: idTypesResult.data.tiposIdentificacion[0].code
          }));
        }
      } else {
        console.error('❌ [NEW-CONTACT] Error cargando tipos de identificación');
        const fallbackTypes = [
          { id: '1', code: '1', name: 'CEDULA', validationLength: { min: 10, max: 10, label: '10 dígitos' } },
          { id: '2', code: '2', name: 'RUC', validationLength: { min: 13, max: 13, label: '13 dígitos' } },
          { id: '3', code: '3', name: 'PASAPORTE', validationLength: { min: 6, max: 15, label: '6-15 caracteres' } },
          { id: '4', code: '4', name: 'ANALOGO', validationLength: { min: 5, max: 20, label: '5-20 caracteres' } }
        ];
        setIdentificationTypes(fallbackTypes);
        setFormData(prev => ({ ...prev, identificationType: '1' }));
      }

    } catch (error) {
      console.error('💥 [NEW-CONTACT] Error inesperado:', error);
    } finally {
      setIsLoadingData(false);
    }
  };
  const handleBankSelect = (bank) => {
    setFormData(prev => ({
      ...prev,
      bankDestination: bank.code
    }));
    setBankSearch(bank.name);
    setShowBankDropdown(false);

    // Limpiar error si existe
    if (errors.bankDestination) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.bankDestination;
        return newErrors;
      });
    }
  };

  const handleCountrySelect = (country) => {
    setFormData(prev => ({
      ...prev,
      countryCode: country.code
    }));
    setCountrySearch('');
    setShowCountryDropdown(false);

    // Limpiar error si existe
    if (errors.countryCode) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.countryCode;
        return newErrors;
      });
    }
  };

  // Función para manejar cambio en búsqueda de banco
  const handleBankSearchChange = (e) => {
    const value = e.target.value;
    setBankSearch(value);
    setShowBankDropdown(true);

    // Si se borra la búsqueda, limpiar selección
    if (!value.trim()) {
      setFormData(prev => ({
        ...prev,
        bankDestination: ''
      }));
    }
  };

  // Función para manejar cambio en búsqueda de país
  const handleCountrySearchChange = (e) => {
    const value = e.target.value;
    setCountrySearch(value);
    setShowCountryDropdown(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let processedValue = value;

    // Aplicar validaciones específicas por campo
    if (name === 'accountNumber') {
      processedValue = value.replace(/[^0-9]/g, '');
    } else if (name === 'phone') {
      const numericValue = value.replace(/[^0-9]/g, '');
      if (numericValue.length > 10) {
        return; // No permite más de 10 dígitos
      }
      processedValue = numericValue;
    } else if (name === 'identificationNumber') {
      const selectedIdType = getSelectedIdTypeInfo();
      if (selectedIdType && selectedIdType.validationLength) {
        const maxLength = selectedIdType.validationLength.max;
        if (value.length > maxLength) {
          return; // No permite escribir más caracteres
        }
        // Para cédula y RUC solo permitir números
        if (['1', '2'].includes(formData.identificationType)) {
          processedValue = value.replace(/[^0-9]/g, '');
        }
      }
    }

    setFormData(prev => ({
      ...prev,
      [name]: processedValue
    }));

    // Limpiar errores del campo editado
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }

    // Validación automática para identificación
    if (name === 'identificationNumber') {
      setIsIdentificationValid(false);
      if (processedValue.trim() && formData.identificationType) {
        validateIdentificationAuto(formData.identificationType, processedValue.trim());
      }
    }

    // Si cambia tipo de identificación, resetear
    if (name === 'identificationType') {
      setFormData(prev => ({
        ...prev,
        identificationNumber: ''
      }));
      setIsIdentificationValid(false);
    }

    // Limpiar resultado de verificación
    if (verificationResult && ['bankDestination', 'accountType', 'accountNumber', 'identificationNumber'].includes(name)) {
      setVerificationResult(null);
    }
  };

  // Validación automática de identificación MEJORADA
  const validateIdentificationAuto = async (idTypeCode, idNumber) => {
    const selectedIdType = identificationTypes.find(type => type.code === idTypeCode);

    if (!selectedIdType) return;

    // Validar usando apiService
    const validation = apiService.validateIdentificationNumber(selectedIdType, idNumber);

    if (validation.isValid) {
      setIsValidatingId(true);
      setIdentificationError(''); // Limpiar error si el formato es correcto

      // Simular validación
      setTimeout(() => {
        setIsIdentificationValid(true);
        setIsValidatingId(false);
        console.log('✅ [NEW-CONTACT] Identificación validada - habilitando campos personales');
      }, 800);
    } else {
      setIsIdentificationValid(false);
      setIsValidatingId(false);
      setIdentificationError(validation.error || 'Formato de identificación no válido'); // Mostrar error de formato
    }
  };

  // Validar correo electrónico
  const validateEmail = (email) => {
    if (!email || !email.trim()) return { isValid: true }; // Campo opcional

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { isValid: false, error: 'El formato del correo no es válido' };
    }

    if (!email.includes('@') || !email.includes('.com')) {
      return { isValid: false, error: 'El correo debe contener @ y .com' };
    }

    return { isValid: true };
  };

  // Validar teléfono
  const validatePhone = (phone) => {
    if (!phone || !phone.trim()) return { isValid: true }; // Campo opcional

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phone)) {
      return { isValid: false, error: 'El número de teléfono debe tener exactamente 10 dígitos' };
    }

    return { isValid: true };
  };

  // Validar formulario completo
  const validateForm = () => {
    const newErrors = {};

    // Validar datos bancarios
    if (!formData.bankDestination) {
      newErrors.bankDestination = 'Selecciona el banco de destino';
    }

    if (!formData.accountType) {
      newErrors.accountType = 'Selecciona el tipo de cuenta';
    }

    if (!formData.accountNumber.trim()) {
      newErrors.accountNumber = 'Ingresa el número de cuenta';
    } else if (formData.accountNumber.length < 8) {
      newErrors.accountNumber = 'El número de cuenta debe tener al menos 8 dígitos';
    }

    // Validar identificación
    if (!isIdentificationValid) {
      newErrors.identificationNumber = 'Debes ingresar una identificación válida';
    }

    // Validar datos personales
    if (!formData.beneficiaryName.trim()) {
      newErrors.beneficiaryName = 'Ingresa el nombre del beneficiario';
    } else if (formData.beneficiaryName.trim().length < 3) {
      newErrors.beneficiaryName = 'El nombre debe tener al menos 3 caracteres';
    }

    // Validar email si se proporciona
    if (formData.email && formData.email.trim()) {
      const emailValidation = validateEmail(formData.email);
      if (!emailValidation.isValid) {
        newErrors.email = emailValidation.error;
      }
    }

    // Validar teléfono si se proporciona
    if (formData.phone && formData.phone.trim()) {
      const phoneValidation = validatePhone(formData.phone);
      if (!phoneValidation.isValid) {
        newErrors.phone = phoneValidation.error;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContinue = () => {
    if (!validateForm()) {
      return;
    }

    // Preparar datos para preguntas de seguridad
    const beneficiaryDataForQuestions = {
      beneficiaryName: formData.beneficiaryName,
      identificationNumber: formData.identificationNumber,
      bankName: banks.find(b => b.code === formData.bankDestination)?.name || 'Banco no encontrado',
      accountTypeName: accountTypes.find(t => t.code === formData.accountType)?.name || 'Tipo no encontrado',
      accountNumber: formData.accountNumber,
      email: formData.email?.trim() || '',
      phone: formData.phone?.trim() || '',
      // Datos para el registro final
      codifi: formData.bankDestination,
      codtidr: formData.identificationType,
      ideclr: formData.identificationNumber,
      nomclr: formData.beneficiaryName.trim(),
      codtcur: formData.accountType,
      codctac: formData.accountNumber.trim(),
      bnfema: formData.email?.trim() || '',
      bnfcel: formData.phone?.trim() || ''
    };

    setVerificationResult(beneficiaryDataForQuestions);
    setCurrentStep('questions');
  };

  const handleSecurityValidated = async (securityData) => {
  try {
    setIsCreating(true);
    console.log('➕ [NEW-CONTACT] Creando beneficiario...');

    const result = await apiService.createBeneficiaryForCurrentUser(securityData.beneficiaryData);

    if (result.success) {
      console.log('✅ [NEW-CONTACT] Beneficiario creado exitosamente:', result.data);
      
      // Almacenar los datos del contacto creado combinando respuesta API + formData
      const completeContactData = {
        // Datos de la respuesta API
        ...result.data,
        
        // Datos del formulario para asegurar completitud
        beneficiaryName: formData.beneficiaryName,
        identificationNumber: formData.identificationNumber,
        accountNumber: formData.accountNumber,
        email: formData.email,
        phone: formData.phone,
        
        // Datos enriquecidos
        bankCode: formData.bankDestination,
        bankName: banks.find(b => b.code === formData.bankDestination)?.name,
        accountTypeCode: formData.accountType,
        accountTypeName: accountTypes.find(t => t.code === formData.accountType)?.name,
        identificationTypeCode: formData.identificationType,
        identificationTypeName: identificationTypes.find(t => t.code === formData.identificationType)?.name
      };
      
      setCreatedContactData(completeContactData);
      setCurrentStep('success');
      
      // Notificar al componente padre
      if (onContactCreated) {
        onContactCreated(completeContactData);
      }

    } else {
      console.error('❌ [NEW-CONTACT] Error:', result.error.message);
      alert('Error al registrar beneficiario: ' + result.error.message);
      setCurrentStep('form');
    }
  } catch (error) {
    console.error('💥 [NEW-CONTACT] Error inesperado:', error);
    alert('Error inesperado al registrar el beneficiario');
    setCurrentStep('form');
  } finally {
    setIsCreating(false);
  }
};

  const handleBackFromQuestions = () => {
    setCurrentStep('form');
    setVerificationResult(null);
  };

  const handleCancelFromQuestions = () => {
    setCurrentStep('form');
    setVerificationResult(null);
  };

  // Funciones para manejar las acciones en la pantalla de éxito
  const handleBackToMenu = () => {
    console.log('🏠 [NEW-CONTACT] Regresando al menú principal');
    onBack();
  };

  const handleProceedToTransfer = () => {
  if (!createdContactData) {
    console.error('❌ [NEW-CONTACT] No hay datos del contacto creado');
    return;
  }

  console.log('💸 [NEW-CONTACT] Procediendo a transferencia con contacto:', createdContactData);
  console.log('🔍 [NEW-CONTACT] FormData actual:', formData);
  
  // Crear objeto con estructura consistente para transferencias
  const contactForTransfer = {
    // IDs y referencias
    id: createdContactData.id || `new-${Date.now()}`,
    
    // Nombres (múltiples propiedades para compatibilidad)
    name: formData.beneficiaryName,
    beneficiaryName: formData.beneficiaryName,
    
    // Identificación (múltiples propiedades para compatibilidad)
    cedula: formData.identificationNumber,
    identificationNumber: formData.identificationNumber,
    identificationTypeCode: formData.identificationType,
    identificationTypeName: identificationTypes.find(t => t.code === formData.identificationType)?.name,
    documentType: formData.identificationType,
    
    // Datos bancarios
    bankCode: formData.bankDestination,
    bank: banks.find(b => b.code === formData.bankDestination)?.name,
    bankName: banks.find(b => b.code === formData.bankDestination)?.name,
    
    // Datos de cuenta
    accountNumber: formData.accountNumber,
    accountType: accountTypes.find(t => t.code === formData.accountType)?.name,
    accountTypeName: accountTypes.find(t => t.code === formData.accountType)?.name,
    accountTypeCode: formData.accountType,
    
    // Contacto
    email: formData.email || '',
    phone: formData.phone || '',
    
    // Metadatos
    isNewlyCreated: true,
    avatar: formData.beneficiaryName.charAt(0).toUpperCase()
  };
  
  // Detectar si es Las Naves o banco externo
  const isLasNaves = detectIfLasNaves(contactForTransfer.bankCode);
  
  console.log(`🏦 [NEW-CONTACT] Banco ${contactForTransfer.bankName} (${contactForTransfer.bankCode}) detectado como ${isLasNaves ? 'Las Naves (interno)' : 'externo'}`);
  console.log('📋 [NEW-CONTACT] Datos completos del contacto:', JSON.stringify(contactForTransfer, null, 2));
  
  // Llamar al callback con los datos y el tipo de transferencia
  if (onProceedToTransfer) {
    onProceedToTransfer({
      contactData: contactForTransfer,
      isInternal: isLasNaves
    });
  }
};
  // Función para detectar si es Las Naves
  const detectIfLasNaves = (bankCode) => {
  // Lista de códigos que corresponden a Las Naves - CORREGIDO
  const lasNavesCodes = ['136']; // Código correcto de Las Naves
  
  // Obtener información del banco por código
  const bankInfo = banks.find(b => b.code === bankCode);
  const bankName = bankInfo?.name || '';
  
  console.log('🔍 [NEW-CONTACT] Verificando banco:', { bankCode, bankName });
  
  // Verificar por código o por nombre
  const isByCode = lasNavesCodes.includes(bankCode);
  const isByName = bankName.toUpperCase().includes('LAS NAVES') || 
                   bankName.toUpperCase().includes('COOP AC LAS NAVES') ||
                   bankName.toUpperCase().includes('COOPERATIVA LAS NAVES');
  
  console.log('🏦 [NEW-CONTACT] Resultado detección:', { isByCode, isByName, finalResult: isByCode || isByName });
  
  return isByCode || isByName;
};

  // Obtener info del tipo de identificación seleccionado
  const getSelectedIdTypeInfo = () => {
    return identificationTypes.find(type => type.code === formData.identificationType);
  };

  // Obtener país seleccionado
  const getSelectedCountry = () => {
    return COUNTRY_CODES.find(country => country.code === formData.countryCode);
  };

  // Renderizar pasos
  if (currentStep === 'questions') {
    return (
      <NewContactQuestions
        beneficiaryData={verificationResult}
        beneficiaryCedula={formData.identificationNumber}
        onSecurityValidated={handleSecurityValidated}
        onBack={handleBackFromQuestions}
        onCancel={handleCancelFromQuestions}
      />
    );
  }

  if (currentStep === 'success') {
    return (
      <div className="p-6 h-full overflow-auto" style={{ backgroundColor: '#F5F9F6' }}>
        <div className="max-w-2xl mx-auto">
          <div className="text-center py-12">
            {/* Icono de éxito */}
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/20" style={{ backgroundColor: '#166534' }}>
              <svg className="w-10 h-10 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M9,20.42L2.79,14.21L5.62,11.38L9,14.77L18.88,4.88L21.71,7.71L9,20.42Z" />
              </svg>
            </div>

            {/* Título y mensaje */}
            <h1 className="text-2xl font-bold text-gray-800 mb-2">¡Beneficiario registrado!</h1>
            <p className="text-gray-600 mb-6">El beneficiario se ha guardado correctamente</p>

            {/* Información del contacto creado */}
            <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-8 text-left">
              <h3 className="text-lg font-semibold text-green-800 mb-4 text-center">Contacto registrado</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-green-700 font-medium">Nombre:</span>
                  <span className="text-gray-700">{createdContactData?.beneficiaryName || verificationResult?.beneficiaryName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-green-700 font-medium">Identificación:</span>
                  <span className="text-gray-700">{createdContactData?.identificationNumber || formData.identificationNumber}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-green-700 font-medium">Banco:</span>
                  <span className="text-gray-700">{createdContactData?.bankName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-green-700 font-medium">Cuenta:</span>
                  <span className="text-gray-700">{createdContactData?.accountTypeName} - {createdContactData?.accountNumber || formData.accountNumber}</span>
                </div>
                {createdContactData?.email && (
                  <div className="flex justify-between items-center">
                    <span className="text-green-700 font-medium">Email:</span>
                    <span className="text-gray-700">{createdContactData.email}</span>
                  </div>
                )}
                {createdContactData?.phone && (
                  <div className="flex justify-between items-center">
                    <span className="text-green-700 font-medium">Teléfono:</span>
                    <span className="text-gray-700">{formData.countryCode} {createdContactData.phone}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Pregunta al usuario qué desea hacer */}
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
              <h3 className="text-green-800 font-medium mb-2">¿Qué deseas hacer ahora?</h3>
              <p className="text-green-700 text-sm">
                Puedes regresar al menú principal o proceder directamente a realizar una transferencia a este contacto
              </p>
            </div>

            {/* Botones de acción */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleBackToMenu}
                className="flex items-center justify-center space-x-2 px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium rounded-xl transition-colors duration-300"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z" />
                </svg>
                <span>Regresar al menú</span>
              </button>

              <button
                onClick={handleProceedToTransfer}
                className="flex items-center justify-center space-x-2 px-6 py-3 text-white font-medium rounded-xl transition-all duration-300 shadow-md shadow-green-500/20"
                style={{ backgroundColor: '#166534' }}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M2,10H20V8H2V10M2,16H20V14H2V16M4,4V6H22V4H4Z" />
                </svg>
                <span>Proceder con transferencia</span>
              </button>
            </div>

            {/* Información adicional */}
            <div className="mt-6 text-sm text-gray-500">
              <p>El contacto se ha guardado y está disponible en tu lista de beneficiarios</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Loading inicial
  if (isLoadingData) {
    return (
      <div className="p-6 h-full overflow-auto" style={{ backgroundColor: '#F5F9F6' }}>
        <div className="max-w-2xl mx-auto">
          <div className="text-center py-12">
            <div className="inline-flex items-center space-x-3">
              <svg className="animate-spin h-8 w-8 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 714 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span className="text-lg text-gray-700">Cargando formulario...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Formulario principal
  return (
    <div className="p-6 h-full overflow-auto" style={{ backgroundColor: '#F5F9F6' }}>
      <div className="max-w-2xl mx-auto">
        {/* Header mejorado con ícono */}
        <div className="flex items-center mb-6">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-gray-500 hover:text-gray-700 transition-colors duration-200 mr-4"
            disabled={isCreating || isValidatingId}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z" />
            </svg>
            <span>Transferencias</span>
          </button>
        </div>

        {/* Título con ícono consistente */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/20" style={{ backgroundColor: '#166534' }}>
            <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15,14C12.33,14 7,15.33 7,18V20H23V18C23,15.33 17.67,14 15,14M6,10V7H4V10H1V12H4V15H6V12H9V10M15,12A4,4 0 0,0 19,8A4,4 0 0,0 15,4A4,4 0 0,0 11,8A4,4 0 0,0 15,12Z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Nuevo beneficiario</h1>
          <p className="text-gray-600">Completa los datos del beneficiario</p>
        </div>

        {/* Información de ayuda con colores actualizados */}
        <div className="bg-green-50 border border-green-200/60 rounded-xl p-4 mb-6">
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-green-700 font-medium mb-1">Completa los datos bancarios</p>
              <p className="text-green-600 text-sm">
                Ingresa los datos bancarios y de identificación. Los campos personales se habilitarán automáticamente al ingresar un número de identificación válido.
              </p>
            </div>
          </div>
        </div>

  {/* Formulario con fondo (coherente con la calculadora) */}
  <div className="bg-white/90 border border-gray-200/60 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-6 space-y-6">

            {/* ========== SECCIÓN 1: DATOS BANCARIOS ========== */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-gray-200/60 pb-2">Datos bancarios</h3>

              {/* Banco de destino con búsqueda */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Banco de destino *
                </label>

                {/* ✅ AGREGAR LA CLASE bank-selector AQUÍ */}
                <div className="relative bank-selector">
                  <input
                    type="text"
                    value={bankSearch}
                    onChange={handleBankSearchChange}
                    onFocus={() => setShowBankDropdown(true)}
                    placeholder="Buscar banco (ej: Pich, Las Naves)..."
                    className={`w-full px-4 py-3 bg-white/90 border rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-400/50 transition-all duration-300 ${errors.bankDestination ? 'border-red-500' : 'border-gray-300'
                      }`}
                  />

                  {/* Dropdown de resultados */}
                  {showBankDropdown && filteredBanks.length > 0 && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                      {filteredBanks.map((bank) => (
                        <button
                          key={bank.code}
                          type="button"
                          onClick={() => handleBankSelect(bank)}
                          className="w-full px-4 py-3 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none transition-colors duration-200 first:rounded-t-xl last:rounded-b-xl"
                        >
                          <div className="font-medium text-gray-800">{bank.name}</div>
                          <div className="text-sm text-gray-500">Código: {bank.code}</div>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Mensaje si no hay resultados */}
                  {showBankDropdown && bankSearch.trim() && filteredBanks.length === 0 && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg p-4">
                      <p className="text-gray-500 text-center">
                        No se encontraron bancos que coincidan con "{bankSearch}"
                      </p>
                    </div>
                  )}
                </div>

                {errors.bankDestination && (
                  <p className="text-red-500 text-sm mt-1">{errors.bankDestination}</p>
                )}

                {/* Indicador de selección actual */}
                {formData.bankDestination && (
                  <p className="text-green-600 text-sm mt-1">
                    ✓ Banco seleccionado: {banks.find(b => b.code === formData.bankDestination)?.name}
                  </p>
                )}
              </div>

              {/* Tipo de cuenta */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de cuenta *
                </label>
                <select
                  name="accountType"
                  value={formData.accountType}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 bg-white/90 border rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-400/50 transition-all duration-300 ${errors.accountType ? 'border-red-500' : 'border-gray-300'
                    }`}
                >
                  <option value="">Selecciona una opción</option>
                  {accountTypes.map((type) => (
                    <option key={type.code} value={type.code}>
                      {type.name}
                    </option>
                  ))}
                </select>
                {errors.accountType && (
                  <p className="text-red-500 text-sm mt-1">{errors.accountType}</p>
                )}
              </div>

              {/* Número de cuenta */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número de cuenta *
                </label>
                <input
                  type="text"
                  name="accountNumber"
                  value={formData.accountNumber}
                  onChange={handleInputChange}
                  placeholder="Ingresa el número de cuenta"
                  className={`w-full px-4 py-3 bg-white/90 border rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-400/50 transition-all duration-300 ${errors.accountNumber ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {errors.accountNumber && (
                  <p className="text-red-500 text-sm mt-1">{errors.accountNumber}</p>
                )}
              </div>
            </div>

            {/* ========== SECCIÓN 2: DATOS DE IDENTIFICACIÓN ========== */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-gray-200/60 pb-2">Datos de identificación</h3>

              {/* Tipo de identificación */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Tipo de identificación *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {identificationTypes.map((type) => (
                    <label key={type.code} className="flex items-center p-3 border border-gray-200/60 rounded-xl hover:bg-white/70 cursor-pointer transition-colors duration-200">
                      <input
                        type="radio"
                        name="identificationType"
                        value={type.code}
                        checked={formData.identificationType === type.code}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-green-600 bg-white border-gray-300 focus:ring-green-500 focus:ring-2"
                      />
                      <span className="ml-2 text-sm text-gray-700">{type.name}</span>
                    </label>
                  ))}
                </div>
                {errors.identificationType && (
                  <p className="text-red-500 text-sm mt-1">{errors.identificationType}</p>
                )}
              </div>

              {/* Número de identificación */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número de identificación *
                  {getSelectedIdTypeInfo()?.validationLength && (
                    <span className="text-gray-500 font-normal ml-1">
                      ({getSelectedIdTypeInfo().validationLength.label})
                    </span>
                  )}
                </label>
                <div className="flex space-x-3">
                  <input
                    type="text"
                    name="identificationNumber"
                    value={formData.identificationNumber}
                    onChange={handleInputChange}
                    placeholder={`Ingresa el ${getSelectedIdTypeInfo()?.name.toLowerCase() || 'número de identificación'}`}
                    disabled={!formData.identificationType}
                    maxLength={getSelectedIdTypeInfo()?.validationLength?.max || 20}
                    className={`flex-1 px-4 py-3 bg-white/90 border rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-400/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${errors.identificationNumber ? 'border-red-500' : 'border-gray-300'
                      }`}
                  />
                  {isValidatingId && (
                    <div className="flex items-center px-3">
                      <svg className="animate-spin h-6 w-6 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 714 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    </div>
                  )}
                  {isIdentificationValid && (
                    <div className="flex items-center px-3">
                      <svg className="w-6 h-6 text-green-500" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M9,20.42L2.79,14.21L5.62,11.38L9,14.77L18.88,4.88L21.71,7.71L9,20.42Z" />
                      </svg>
                    </div>
                  )}
                </div>
                {errors.identificationNumber && (
                  <p className="text-red-500 text-sm mt-1">{errors.identificationNumber}</p>
                )}
                {identificationError && (
                  <p className="text-red-500 text-sm mt-1 flex items-center">
                    <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z" />
                    </svg>
                    {identificationError}
                  </p>
                )}
                {
                  isIdentificationValid && !identificationError && (
                    <p className="text-green-600 text-sm mt-1">✓ Identificación validada correctamente</p>
                  )
                }
              </div>
            </div>

            {/* ========== SECCIÓN 3: DATOS PERSONALES (SOLO SI IDENTIFICACIÓN ES VÁLIDA) ========== */}
            {isIdentificationValid && (
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-gray-200/60 pb-2">Datos personales del beneficiario</h3>

                {/* Nombre del beneficiario */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre completo del beneficiario *
                  </label>
                  <input
                    type="text"
                    name="beneficiaryName"
                    value={formData.beneficiaryName}
                    onChange={handleInputChange}
                    placeholder="Ingresa el nombre completo"
                    className={`w-full px-4 py-3 bg-white/90 border rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-400/50 transition-all duration-300 ${errors.beneficiaryName ? 'border-red-500' : 'border-gray-300'
                      }`}
                  />
                  {errors.beneficiaryName && (
                    <p className="text-red-500 text-sm mt-1">{errors.beneficiaryName}</p>
                  )}
                </div>

                {/* Correo electrónico */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Correo electrónico (opcional)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="w-5 h-5 text-gray-400" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20,8L12,13L4,8V6L12,11L20,6M20,4H4C2.89,4 2,4.89 2,6V18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18V6C22,4.89 21.1,4 20,4Z" />
                      </svg>
                    </div>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="ejemplo@correo.com"
                      className={`w-full pl-10 pr-4 py-3 bg-white/90 border rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-400/50 transition-all duration-300 ${errors.email ? 'border-red-500' : 'border-gray-300'
                        }`}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                  )}
                  <p className="text-gray-500 text-sm mt-1">Debe contener @ y .com</p>
                </div>

                {/* Número de teléfono */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Número de teléfono celular (opcional)
                  </label>
                  <div className="flex space-x-3">
                    {/* Selector de código de país */}
                    <div className="relative country-selector" ref={countrySelectorRef}>
                      <button
                        type="button"
                        onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                        className="flex items-center space-x-2 px-3 py-3 bg-white/90 border border-gray-300 rounded-xl hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-400/50 transition-all duration-300 min-w-[120px]"
                      >
                        <span className="text-lg">{getSelectedCountry()?.flag || '🌍'}</span>
                        <span className="text-gray-700 font-medium text-sm">{getSelectedCountry()?.country.split(' ')[0]}</span>
                        <span className="text-gray-500 text-sm">{formData.countryCode}</span>
                        <svg className="w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z" />
                        </svg>
                      </button>

                      {/* Dropdown de países */}
                      {showCountryDropdown && (
                        <div
                          ref={countryDropdownRef}
                          className={`absolute z-50 w-80 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto ${dropdownPosition === 'top' ? 'bottom-full mb-2' : 'mt-1'
                            }`}
                        >
                          {filteredCountries.length === 0 ? (
                            <div className="p-4 text-center text-gray-500">
                              No se encontraron países que coincidan con "{countrySearch}"
                            </div>
                          ) : (
                            filteredCountries.map((country) => (
                              <button
                                key={country.code}
                                type="button"
                                onClick={() => handleCountrySelect(country)}
                                className="w-full px-4 py-3 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none transition-colors duration-200 first:rounded-t-xl last:rounded-b-xl"
                              >
                                <div className="flex items-center space-x-3">
                                  <span className="text-lg">{country.flag}</span>
                                  <span className="font-medium text-gray-800">{country.country}</span>
                                  <span className="text-gray-500">{country.code}</span>
                                </div>
                              </button>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                    <input
                      type="text"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="999 999 999"
                      className={`flex-1 px-4 py-3 bg-white/90 border rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-400/50 transition-all duration-300 ${errors.phone ? 'border-red-500' : 'border-gray-300'
                        }`}
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                  )}
                  <p className="text-gray-500 text-sm mt-1">
                    Exactamente 10 dígitos ({formData.phone.length}/10)
                  </p>
                </div>
              </div>
            )}

            {/* ========== BOTONES ========== */}
            <div className="flex space-x-4 pt-6 border-t border-gray-200/60">
              <button
                type="button"
                onClick={onBack}
                className="flex-1 bg-gray-200/80 hover:bg-gray-300/80 text-gray-800 font-medium py-3 px-6 rounded-xl transition-colors duration-300"
                disabled={isCreating || isValidatingId}
              >
                Cancelar
              </button>

              {isIdentificationValid && (
                <button
                  type="button"
                  onClick={handleContinue}
                  disabled={isCreating}
                  className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium py-3 px-6 rounded-xl transition-all duration-300 flex items-center justify-center shadow-md shadow-green-500/20"
                >
                  {isCreating ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 714 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Procesando...
                    </>
                  ) : (
                    'Verificar datos'
                  )}
                </button>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default NewContact;