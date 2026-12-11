import { NativeTabs } from "expo-router/native-tabs";

export default function AppTabs() {
	return (
		<NativeTabs
			backgroundColor="rgba(28,29,32,0.82)"
			blurEffect="systemMaterialDark"
			indicatorColor="rgba(245,181,68,0.22)"
			tintColor="#F5B544"
			disableIndicator={false}
			labelStyle={{
				default: { color: "#92949B" },
				selected: { color: "#F5B544" },
			}}
		>
			<NativeTabs.Trigger name="index">
				<NativeTabs.Trigger.Label>Ta emot</NativeTabs.Trigger.Label>
				<NativeTabs.Trigger.Icon
					src={require("@/assets/images/tabIcons/home.png")}
					renderingMode="template"
				/>
			</NativeTabs.Trigger>

			<NativeTabs.Trigger name="dispatch">
				<NativeTabs.Trigger.Label>Lämna ut</NativeTabs.Trigger.Label>
				<NativeTabs.Trigger.Icon
					src={require("@/assets/images/tabIcons/explore.png")}
					renderingMode="template"
				/>
			</NativeTabs.Trigger>
		</NativeTabs>
	);
}
