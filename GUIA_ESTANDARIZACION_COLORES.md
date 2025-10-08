# Guía de Estandarización de Colores - Sistema Chunchi

## Resumen de Cambios Realizados

He actualizado el sistema web para estandarizar los colores con la aplicación móvil. Los principales cambi### Verificación de Implementación

Para cada componente actualizado, verifica:
1. ✅ Botones usan gradiente verde
2. ✅ Enlaces usan verde (`#166534`)
3. ✅ CTAs especiales usan naranja (`#B45309`)
4. ✅ Estados hover funcionan correctamente
5. ✅ Focus en inputs muestra borde verde
6. ✅ Iconos en verde (`#14532D` o `#166534`)
7. ✅ No quedan referencias a colores azules

### Componentes Actualizados - Resumen

| Componente | Estado | Elementos Actualizados |
|------------|---------|------------------------|
| `LoginPage.jsx` | ✅ Completo | Botones, enlaces, inputs, iconos, elementos decorativos |
| `RegisterPage.jsx` | ✅ Completo | Botón principal |
| `TwoFactorAuthPage.jsx` | ✅ Completo | Fondo, botón, enlaces, inputs, decorativos |
| `Sidebar.jsx` | ✅ Completo | Menú activo, iconos, hover, indicadores |
| `Dashboard.jsx` | ✅ Completo | Botones, tarjetas, iconos, acciones rápidas |en:

### 1. LoginPage.jsx - ✅ COMPLETADO
- **Botón principal**: Ahora usa gradiente verde (`#14532D` → `#166534` → `#22c55e`)
- **Enlaces**: Cambiados de azul a verde (`#166534` con hover `#14532D`)
- **Enlace de registro**: Estilo naranja especial con fondo (`#B45309`)
- **Campos de input**: Bordes verdes al hacer focus (`#14532D`)
- **Iconos**: Actualizados a colores verde y naranja
- **Elementos decorativos**: Gradientes verdes en lugar de azules

### 2. RegisterPage.jsx - ✅ COMPLETADO
- **Botón "Continuar"**: Actualizado con gradiente verde matching login

### 3. TwoFactorAuthPage.jsx - ✅ COMPLETADO
- **Fondo**: Gradiente verde en lugar de azul/gris
- **Botón "Verificar Código"**: Gradiente verde principal
- **Enlaces**: Verde con hover más oscuro
- **Inputs en focus**: Bordes verdes
- **Elementos decorativos**: Actualizados a tonos verdes y naranjas

### 4. Sidebar.jsx - ✅ COMPLETADO
- **Elementos activos**: Fondo verde claro con texto verde oscuro
- **Iconos**: Todos los iconos ahora en verde
- **Estados hover**: Verde claro consistente
- **Indicadores activos**: Verde principal en lugar de azul
- **Botones de submenú**: Actualizado sistema de colores

### 5. Dashboard.jsx - ✅ COMPLETADO
- **Botones principales**: Gradiente verde
- **Tarjetas de productos**: Fondos verdes en diferentes tonalidades
- **Iconos**: Todos actualizados a verde
- **Acciones rápidas**: Colores verdes consistentes
- **Indicadores**: Verde principal

### 6. Archivo de Tema CSS - ✅ CREADO
- Creado `src/styles/chunchi-theme.css` con variables CSS y clases utilitarias
- Importado en `src/index.css`

## Paleta de Colores Estandarizada

### Colores Principales (Verde)
```css
--chunchi-green-900: #14532D;    /* Verde principal - botones primarios */
--chunchi-green-700: #166534;    /* Verde medio - enlaces, estados hover */
--chunchi-green-600: #16a34a;    /* Verde claro */
--chunchi-green-500: #22c55e;    /* Verde acento */
--chunchi-green-100: #ECFDF5;    /* Fondo verde muy claro */
--chunchi-green-50: #F0FDF4;     /* Fondo verde ultraclaro */
```

### Colores de Acento (Naranja)
```css
--chunchi-orange-700: #B45309;   /* Naranja principal - CTAs, registro */
--chunchi-orange-600: #D97706;   /* Naranja medio */
--chunchi-orange-200: #FED7AA;   /* Bordes naranjas */
--chunchi-orange-100: #FFEDD5;   /* Fondo naranja claro */
--chunchi-orange-50: #FFF7ED;    /* Fondo naranja ultraclaro */
```

### Colores Neutros
```css
--chunchi-bg: #F5F9F6;           /* Fondo principal con tinte verde */
--chunchi-white: #FFFFFF;
--chunchi-dark: #0F172A;         /* Texto oscuro */
--chunchi-muted: #64748B;        /* Texto secundario */
--chunchi-line: #E2E8F0;         /* Líneas y bordes */
```

## Mapeo de Colores (Antes → Después)

| Elemento | Color Anterior | Color Nuevo | Variable CSS |
|----------|----------------|-------------|--------------|
| Botón primario | `bg-blue-600` | Verde gradiente | `var(--chunchi-green-900)` |
| Enlaces principales | `text-blue-600` | `#166534` | `var(--chunchi-green-700)` |
| Enlaces hover | `text-blue-800` | `#14532D` | `var(--chunchi-green-900)` |
| CTA de registro | `text-blue-600` | `#B45309` | `var(--chunchi-orange-700)` |
| Focus en inputs | `border-blue-500` | `#14532D` | `var(--chunchi-green-900)` |
| Iconos activos | `text-blue-600` | `#14532D` | `var(--chunchi-green-900)` |

## Patrones de Uso

### Botones Primarios
```css
background: linear-gradient(to right, var(--chunchi-green-900), var(--chunchi-green-700), var(--chunchi-green-500));
box-shadow: 0 4px 14px 0 rgba(20, 83, 45, 0.4);
```

### Botones Secundarios/CTA
```css
background: linear-gradient(to right, rgba(180, 83, 9, 0.1), rgba(255, 247, 237, 0.3));
color: var(--chunchi-orange-700);
border: 1px solid var(--chunchi-orange-200);
```

### Enlaces
```css
color: var(--chunchi-green-700);
/* Hover */
color: var(--chunchi-green-900);
```

### Inputs en Focus
```css
border-color: var(--chunchi-green-900);
box-shadow: 0 0 0 2px rgba(20, 83, 45, 0.2);
```

## Componentes Pendientes de Actualizar

Los siguientes componentes aún contienen colores azules que deben actualizarse:

### Dashboard Components (Prioridad Alta)
- `AccountCreatedSuccess.jsx` - Líneas 49, 89, 136
- `AddAccountToBeneficiary.jsx` - Líneas 276, 438
- `CardsProductForm.jsx` - Líneas 178, 305, 346, 482
- `CreditProductForm.jsx`
- `InvestmentProductForm.jsx`
- `SavingsProductForm.jsx`

### Otros Components
- `ForgotPassword.jsx`
- `SecurityQuestionsPage.jsx`

## Instrucciones para Actualizar Componentes Restantes

### 1. Buscar y Reemplazar Colores de Tailwind

**Clases a buscar y reemplazar:**
```
bg-blue-600 → Usar var(--chunchi-green-900) o clase .btn-primary
bg-blue-700 → Usar var(--chunchi-green-700) 
bg-blue-500 → Usar var(--chunchi-green-600)
text-blue-600 → Usar var(--chunchi-green-700) o clase .link-primary
text-blue-800 → Usar var(--chunchi-green-900)
border-blue-500 → Usar var(--chunchi-green-900)
ring-blue-500 → Usar rgba(20, 83, 45, 0.2)
```

### 2. Patrón para Botones
```jsx
// Reemplazar esto:
className="bg-blue-600 hover:bg-blue-700 text-white..."

// Por esto:
className="text-white font-bold rounded-lg transition-all duration-300..."
style={{
  background: 'linear-gradient(to right, #14532D, #166534, #22c55e)',
  boxShadow: '0 4px 14px 0 rgba(20, 83, 45, 0.4)'
}}
onMouseEnter={(e) => {
  e.target.style.background = 'linear-gradient(to right, #0f3a21, #14532D, #166534)';
  e.target.style.boxShadow = '0 6px 20px 0 rgba(20, 83, 45, 0.5)';
}}
onMouseLeave={(e) => {
  e.target.style.background = 'linear-gradient(to right, #14532D, #166534, #22c55e)';
  e.target.style.boxShadow = '0 4px 14px 0 rgba(20, 83, 45, 0.4)';
}}
```

### 3. Patrón para Enlaces
```jsx
// Reemplazar esto:
className="text-blue-600 hover:text-blue-800"

// Por esto:
className="font-semibold transition-colors duration-300 hover:underline"
style={{ color: '#166534' }}
onMouseEnter={(e) => e.target.style.color = '#14532D'}
onMouseLeave={(e) => e.target.style.color = '#166534'}
```

### 4. Para CTAs de Registro/Especiales
```jsx
style={{
  color: '#B45309',
  background: 'linear-gradient(to right, rgba(180, 83, 9, 0.1), rgba(255, 247, 237, 0.3))',
  padding: '2px 8px',
  borderRadius: '6px',
  border: '1px solid rgba(254, 215, 170, 0.5)'
}}
```

## Clases CSS Utilitarias Disponibles

Puedes usar estas clases en lugar de estilos inline:

- `.btn-primary` - Botón principal verde
- `.btn-secondary` - Botón secundario naranja
- `.input-chunchi` - Estilo para inputs
- `.link-primary` - Enlaces principales
- `.link-cta` - Enlaces de CTA (naranja)
- `.text-chunchi-primary` - Texto verde principal
- `.text-chunchi-accent` - Texto naranja
- `.bg-chunchi-primary` - Fondo principal
- `.gradient-chunchi-primary` - Gradiente verde

## Verificación de Implementación

Para cada componente actualizado, verifica:
1. ✅ Botones usan gradiente verde
2. ✅ Enlaces usan verde (`#166534`)
3. ✅ CTAs especiales usan naranja (`#B45309`)
4. ✅ Estados hover funcionan correctamente
5. ✅ Focus en inputs muestra borde verde
6. ✅ No quedan referencias a colores azules

## Beneficios de la Estandarización

1. **Consistencia visual** entre web y móvil
2. **Identidad de marca unificada**
3. **Mejor experiencia de usuario**
4. **Mantenimiento más fácil** con variables CSS
5. **Escalabilidad** para futuros componentes

---

**Nota**: Este documento debe actualizarse conforme se vayan implementando los cambios en los componentes restantes.