import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { Colores } from '@/constants/colores';

type Props = TextInputProps & {
  etiqueta: string;
  esClave?: boolean;
};

export function Campo({ etiqueta, esClave = false, ...rest }: Props) {
  const [oculto, setOculto] = useState(esClave);

  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <View style={styles.filaInput}>
        <TextInput
          style={styles.input}
          placeholderTextColor="#8D99AE"
          secureTextEntry={oculto}
          autoCapitalize={esClave ? 'none' : rest.autoCapitalize}
          {...rest}
        />
        {esClave && (
          <Pressable onPress={() => setOculto(!oculto)} style={styles.botonOjo}>
            <Text style={styles.textoOjo}>{oculto ? 'Mostrar' : 'Ocultar'}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { marginBottom: 14 },
  etiqueta: { fontSize: 14, fontWeight: '600', color: Colores.texto, marginBottom: 6 },
  filaInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 10,
  },
  input: { flex: 1, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: Colores.texto },
  botonOjo: { paddingHorizontal: 12, paddingVertical: 10 },
  textoOjo: { color: Colores.primario, fontWeight: '600', fontSize: 13 },
});