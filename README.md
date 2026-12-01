# Inquilino

**Tu arriendo pagado a tiempo construye tu historial crediticio.**

Inquilino es una plataforma digital para formalizar el arriendo entre personas en Colombia, sin inmobiliaria: estudio del arrendatario, contrato con firma electrónica, pago en línea, seguro para el propietario y reporte del pago a las centrales de riesgo.

> Estado: **validación**. Este repositorio contiene la landing page y la lista de espera con las que medimos el interés antes de construir el producto.

## El problema

- En Colombia unos 7,4 millones de hogares viven en arriendo, y cerca de la mitad de los arriendos se pactan directamente entre personas.
- Pagar el arriendo a tiempo normalmente no se refleja en el historial crediticio de quien lo paga.
- La mayoría de los arriendos directos no tiene seguro contra el no pago del canon, lo que expone el patrimonio del propietario.
- La informalidad deja a ambas partes sin un contrato claro ni un registro de los pagos.

## La propuesta

**Para arrendatarios**
- Construir historial crediticio con un pago que ya hacen cada mes.
- Aprobación digital, sin codeudor ni papeleo.
- Contrato y pagos ordenados en un solo lugar.

**Para propietarios**
- Conocer la capacidad de pago del futuro inquilino.
- Proteger su patrimonio con un seguro de arrendamiento de aseguradoras aliadas.
- Contrato formal firmado digitalmente y recaudo ordenado.

## Cómo funcionará

1. **Estudio:** con autorización del arrendatario, se revisan sus aportes a seguridad social para calcular su capacidad de pago.
2. **Seguro:** una aseguradora aliada emite la póliza de arrendamiento.
3. **Contrato digital:** arrendatario y propietario firman electrónicamente.
4. **Pago en línea:** el canon se paga por pasarelas de pago autorizadas y llega directo al propietario.
5. **Historial:** cada pago se reporta a las centrales de riesgo, por mandato del propietario.

Más adelante: servicios para el hogar (trasteo, aseo, instalaciones, pintura) de proveedores aliados.

Inquilino no es una aseguradora ni una entidad financiera: los seguros los emiten aseguradoras aliadas y los pagos los procesan pasarelas autorizadas.

## Este repositorio

| Ruta | Contenido |
|---|---|
| `sitio/` | Landing page y política de tratamiento de datos |
| `lambda/` | Función que registra a los interesados en la lista de espera |
| `amplify.yml` | Configuración de publicación en AWS Amplify |
| `docs/despliegue.md` | Guía técnica de despliegue |

## Contacto

julieta.labs.co@gmail.com
