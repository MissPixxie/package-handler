import { useState } from "react";
import {
	StyleSheet,
	Text,
	View,
	TouchableOpacity,
	TextInput,
	ScrollView,
	StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useZebraScanner } from "@karus-systems/react-native-zebra-datawedge";

const COLORS = {
	background: "#111214",
	surface: "#1C1D20",
	surfaceLight: "#25262A",
	border: "rgba(255,255,255,0.10)",
	amber: "#F5B544",
	text: "#F5F5F5",
	muted: "#92949B",
	success: "#65B887",
	danger: "#E87979",
};

export default function DispatchScreen() {
	const [scannedCode, setScannedCode] = useState("");
	const [barcodeType, setBarcodeType] = useState("");
	const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
	const [idNumber, setIdNumber] = useState("");
	const [idScanned, setIdScanned] = useState(false);
	const [manualEntry, setManualEntry] = useState(false);

	const { hasHardwareScanner, isChecking, scannerState } = useZebraScanner({
		onBarcode: (event) => {
			const code = event.data;
			setScannedCode(code);
			setBarcodeType(event.labelType ?? "");

			if (selectedPackage === null) {
				setSelectedPackage(code);
			} else {
				setIdNumber(code);
				setIdScanned(true);
			}
		},
	});

	const resetForm = () => {
		setScannedCode("");
		setSelectedPackage(null);
		setIdNumber("");
		setIdScanned(false);
		setManualEntry(false);
		setBarcodeType("");
	};

	const completeDispatch = () => {
		if (!selectedPackage || (!idScanned && !idNumber.trim())) return;

		// TODO: Save the handover in the backend.
		console.log("Package handed over:", selectedPackage);
		console.log("Customer ID:", idNumber);

		resetForm();
	};

	const scannerReady = hasHardwareScanner && scannerState === "ready";

	return (
		<View style={styles.container}>
			<StatusBar barStyle="light-content" />

			<SafeAreaView style={styles.safeArea}>
				<ScrollView
					contentContainerStyle={styles.content}
					showsVerticalScrollIndicator={false}
				>
					{/* HEADER */}
					<View style={styles.header}>
						<View>
							<Text style={styles.title}>Lämna ut paket</Text>
							<Text style={styles.subtitle}>
								Lämna ut kundpaket
							</Text>
						</View>
					</View>

					{/* SCANNER STATUS */}
					<View
						style={{
							flexDirection: "row",
							justifyContent: "center",
							alignItems: "center",
							gap: 8,
						}}
					>
						<View
							style={[
								styles.statusDot,
								{
									backgroundColor: scannerReady
										? COLORS.success
										: COLORS.amber,
								},
							]}
						/>
						<Text style={styles.muted}>
							{isChecking
								? "Kontrollerar scanner..."
								: scannerReady
									? "Scanner redo"
									: hasHardwareScanner
										? `Status: ${scannerState}`
										: "Ingen scanner hittad"}
						</Text>
					</View>

					{/* PACKAGE SCAN */}
					<View style={styles.card}>
						<View style={styles.sectionHeader}>
							<View style={styles.iconBox}>
								<Text style={styles.amberIcon}>01</Text>
							</View>
							<View style={styles.flex}>
								<Text style={styles.cardTitle}>Välj paket</Text>
								<Text style={styles.muted}>
									Välj vilket paket som ska lämnas ut
								</Text>
							</View>
							{selectedPackage && (
								<Text style={styles.checkmark}>✓</Text>
							)}
						</View>

						<View style={styles.scanBox}>
							<Text style={styles.scanValue}>
								{selectedPackage ||
									"Lista med ankomna paket..."}
							</Text>
							{selectedPackage && (
								<Text style={styles.successText}>
									Package scanned
								</Text>
							)}
						</View>
					</View>

					{/* CUSTOMER ID */}
					<View style={styles.card}>
						<View style={styles.sectionHeader}>
							<View style={styles.iconBox}>
								<Text style={styles.amberIcon}>02</Text>
							</View>
							<View style={styles.flex}>
								<Text style={styles.cardTitle}>
									Verifiera kund
								</Text>
								<Text style={styles.muted}>
									Scanna kundens ID eller ange personnummer
									manuellt
								</Text>
							</View>
							{idScanned && (
								<Text style={styles.checkmark}>✓</Text>
							)}
						</View>

						<View style={styles.scanBox}>
							<Text style={styles.scanLabel}>
								KUNDENS PERSONNUMMER
							</Text>
							<Text style={styles.scanValue}>
								{idScanned
									? "ID scannad"
									: "Ingen ID scannad än"}
							</Text>
							{idScanned && (
								<Text style={styles.successText}>
									Identifikation verifierad
								</Text>
							)}
						</View>

						<TouchableOpacity
							style={styles.secondaryButton}
							onPress={() => setManualEntry(!manualEntry)}
						>
							<Text style={styles.secondaryButtonText}>
								{manualEntry
									? "Stäng av manuell inmatning"
									: "Ange personnummer manuellt"}
							</Text>
						</TouchableOpacity>

						{manualEntry && (
							<TextInput
								style={styles.input}
								value={idNumber}
								onChangeText={(value) => {
									setIdNumber(value);
									setIdScanned(false);
								}}
								placeholder="YYYYMMDDXXXX"
								placeholderTextColor={COLORS.muted}
								keyboardType="numeric"
								maxLength={13}
							/>
						)}
					</View>

					{/* CONFIRM */}
					<View style={styles.confirmCard}>
						<Text style={styles.cardTitle}>Complete handover</Text>
						<Text style={styles.muted}>
							Both the package and customer must be verified.
						</Text>

						<View style={styles.checkRow}>
							<Text style={styles.checkLabel}>
								Package scanned
							</Text>
							<Text
								style={
									selectedPackage
										? styles.checkmark
										: styles.pending
								}
							>
								{selectedPackage ? "✓" : "○"}
							</Text>
						</View>

						<View style={styles.checkRow}>
							<Text style={styles.checkLabel}>
								Customer verified
							</Text>
							<Text
								style={
									idScanned || idNumber.trim()
										? styles.checkmark
										: styles.pending
								}
							>
								{idScanned || idNumber.trim() ? "✓" : "○"}
							</Text>
						</View>

						<TouchableOpacity
							style={[
								styles.primaryButton,
								(!selectedPackage ||
									(!idScanned && !idNumber.trim())) &&
									styles.disabledButton,
							]}
							disabled={
								!selectedPackage ||
								(!idScanned && !idNumber.trim())
							}
							onPress={completeDispatch}
						>
							<Text style={styles.primaryButtonText}>
								Complete handover
							</Text>
							<Text style={styles.primaryArrow}>→</Text>
						</TouchableOpacity>

						<Text style={styles.note}>
							No customer signature required.
						</Text>
					</View>
				</ScrollView>
			</SafeAreaView>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: COLORS.background,
	},
	safeArea: {
		flex: 1,
	},
	content: {
		padding: 20,
		paddingBottom: 130,
		gap: 18,
	},
	flex: {
		flex: 1,
	},
	header: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		paddingVertical: 10,
	},
	eyebrow: {
		color: COLORS.amber,
		fontSize: 10,
		fontWeight: "700",
		letterSpacing: 2,
		marginBottom: 6,
	},
	title: {
		color: COLORS.text,
		fontSize: 32,
		fontWeight: "800",
	},
	subtitle: {
		color: COLORS.muted,
		fontSize: 13,
		marginTop: 4,
	},
	headerIcon: {
		width: 48,
		height: 48,
		borderRadius: 15,
		backgroundColor: "rgba(245,181,68,0.12)",
		borderWidth: 1,
		borderColor: "rgba(245,181,68,0.25)",
		alignItems: "center",
		justifyContent: "center",
	},
	headerIconText: {
		color: COLORS.amber,
		fontSize: 24,
		fontWeight: "800",
	},
	statusCard: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
		backgroundColor: COLORS.surface,
		borderWidth: 1,
		borderColor: COLORS.border,
		borderRadius: 16,
		padding: 15,
	},
	statusDot: {
		width: 8,
		height: 8,
		borderRadius: 4,
	},
	statusTitle: {
		color: COLORS.text,
		fontSize: 13,
		fontWeight: "700",
	},
	statusIcon: {
		color: COLORS.amber,
		fontSize: 25,
	},
	muted: {
		color: COLORS.muted,
		fontSize: 12,
		lineHeight: 18,
	},
	card: {
		backgroundColor: "rgba(255,255,255,0.045)",
		borderWidth: 1,
		borderColor: COLORS.border,
		borderRadius: 20,
		padding: 16,
		gap: 15,
	},
	sectionHeader: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
	},
	iconBox: {
		width: 40,
		height: 40,
		borderRadius: 12,
		backgroundColor: "rgba(245,181,68,0.12)",
		alignItems: "center",
		justifyContent: "center",
	},
	amberIcon: {
		color: COLORS.amber,
		fontSize: 14,
		fontWeight: "800",
	},
	cardTitle: {
		color: COLORS.text,
		fontSize: 16,
		fontWeight: "700",
	},
	checkmark: {
		color: COLORS.success,
		fontSize: 22,
		fontWeight: "800",
	},
	scanBox: {
		backgroundColor: "rgba(255,255,255,0.035)",
		borderWidth: 1,
		borderColor: COLORS.border,
		borderRadius: 14,
		padding: 16,
		gap: 8,
	},
	scanLabel: {
		color: COLORS.muted,
		fontSize: 10,
		fontWeight: "700",
		letterSpacing: 1.5,
	},
	scanValue: {
		color: COLORS.text,
		fontSize: 17,
		fontWeight: "600",
	},
	successText: {
		color: COLORS.success,
		fontSize: 11,
	},
	helper: {
		color: COLORS.muted,
		fontSize: 11,
		textAlign: "center",
	},
	secondaryButton: {
		backgroundColor: COLORS.surfaceLight,
		borderWidth: 1,
		borderColor: COLORS.border,
		borderRadius: 12,
		padding: 14,
		alignItems: "center",
	},
	secondaryButtonText: {
		color: COLORS.text,
		fontSize: 13,
		fontWeight: "600",
	},
	input: {
		backgroundColor: COLORS.surfaceLight,
		borderWidth: 1,
		borderColor: COLORS.border,
		borderRadius: 12,
		padding: 14,
		color: COLORS.text,
		fontSize: 15,
	},
	confirmCard: {
		backgroundColor: COLORS.surface,
		borderWidth: 1,
		borderColor: "rgba(245,181,68,0.22)",
		borderRadius: 20,
		padding: 17,
		gap: 14,
	},
	checkRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		borderBottomWidth: 1,
		borderBottomColor: COLORS.border,
		paddingVertical: 8,
	},
	checkLabel: {
		color: COLORS.text,
		fontSize: 13,
	},
	pending: {
		color: COLORS.muted,
		fontSize: 20,
	},
	primaryButton: {
		flexDirection: "row",
		justifyContent: "center",
		alignItems: "center",
		gap: 10,
		backgroundColor: COLORS.amber,
		borderRadius: 12,
		padding: 16,
	},
	primaryButtonText: {
		color: "#171717",
		fontSize: 14,
		fontWeight: "800",
	},
	primaryArrow: {
		color: "#171717",
		fontSize: 18,
		fontWeight: "800",
	},
	disabledButton: {
		opacity: 0.35,
	},
	note: {
		color: COLORS.muted,
		fontSize: 10,
		textAlign: "center",
	},
});
