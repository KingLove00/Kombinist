import { NativeTabs } from 'expo-router/native-tabs';

export default function TabsLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="(wardrobe)">
        <NativeTabs.Trigger.Label>Dolabım</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'tshirt', selected: 'tshirt.fill' }} md="checkroom" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="(outfits)">
        <NativeTabs.Trigger.Label>Kombinlerim</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'heart.text.square', selected: 'heart.text.square.fill' }}
          md="favorite"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
