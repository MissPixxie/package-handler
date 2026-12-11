import { useRef, useState } from "react";
import {
	StyleSheet,
	TouchableOpacity,
	Image,
	View,
	Text,
	TextInput,
	ScrollView,
	StatusBar,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { SafeAreaView } from "react-native-safe-area-context";
import { extractTextFromImage } from "expo-text-extractor";
import { Asset } from "expo-asset";

const COLORS = {
	background: "#111214",
	surface: "#1C1D20",
	surfaceLight: "#25262A",
	glass: "rgba(255,255,255,0.045)",
	border: "rgba(255,255,255,0.10)",
	amber: "#F5B544",
	amberLight: "#FFE3A3",
	text: "#F5F5F5",
	muted: "#92949B",
	success: "#65B887",
	danger: "#E87979",
};

export default function HomeScreen() {
	const cameraRef = useRef<CameraView>(null);

	const [permission, requestPermission] = useCameraPermissions();
	const [cameraOpen, setCameraOpen] = useState(false);
	const [photoUri, setPhotoUri] = useState<string | null>(null);
	const [email, setEmail] = useState("");
	const [dispatchList, setDispatchList] = useState<string[]>([]);
	const [ocrStatus, setOcrStatus] = useState("");
	const [isReading, setIsReading] = useState(false);

	const takePhoto = async () => {
		if (!cameraRef.current || isReading) return;

		try {
			const photo = await cameraRef.current.takePictureAsync({
				quality: 0.8,
			});

			if (!photo) return;

			setPhotoUri(photo.uri);
			setCameraOpen(false);
			setOcrStatus("Reading shipping label...");
			setIsReading(true);

			// TEMPORARY TEST MODE:
			// Reads the saved test image instead of the camera photo.
			// Replace with photo.uri when testing the real camera OCR.
			const testImage = Asset.fromModule(
				require("../../assets/testbilder/frakt.jpg"),
			);

			await testImage.downloadAsync();

			const imageUri = testImage.localUri ?? testImage.uri;
			const extractedLines = await extractTextFromImage(imageUri);

			console.log("OCR RESULT:", extractedLines);

			const extractedText = extractedLines.join(" ");

			const emailMatch = extractedText.match(
				/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i,
			);

			if (emailMatch) {
				setEmail(emailMatch[0]);
				setOcrStatus("Email address hittad");
			} else {
				setEmail("");
				setOcrStatus("Ingen e-postadress hittad. Försök igen.");
			}
		} catch (error) {
			console.error("OCR error:", error);
			setOcrStatus("Kunde inte läsa av etiketten. Försök igen.");
		} finally {
			setIsReading(false);
		}
	};

	const addToDispatchList = () => {
		const normalizedEmail = email.trim().toLowerCase();

		if (
			!normalizedEmail ||
			!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
		) {
			setOcrStatus("Ange en giltig e-postadress.");
			return;
		}

		setDispatchList((current) => [...current, normalizedEmail]);
		setEmail("");
		setPhotoUri(null);
		setOcrStatus("");
	};

	const removeFromDispatchList = (index: number) => {
		setDispatchList((current) => current.filter((_, i) => i !== index));
	};

	if (!permission) {
		return <View style={styles.container} />;
	}

	if (!permission.granted) {
		return (
			<View style={styles.container}>
				<StatusBar barStyle="light-content" />
				<SafeAreaView style={styles.content}>
					<Text style={styles.title}>Kamera åtkomst</Text>
					<Text style={styles.muted}>
						Appen behöver åtkomst till kameran för att skanna
						fraktetiketter. Vänligen ge åtkomst genom att trycka på
						knappen nedan.
					</Text>

					<TouchableOpacity
						style={styles.primaryButton}
						onPress={requestPermission}
					>
						<Text style={styles.primaryButtonText}>
							Tillåt kamera
						</Text>
					</TouchableOpacity>
				</SafeAreaView>
			</View>
		);
	}

	if (cameraOpen) {
		return (
			<View style={styles.cameraContainer}>
				<StatusBar barStyle="light-content" />

				<CameraView
					ref={cameraRef}
					style={styles.camera}
					facing="back"
				/>

				<View style={styles.cameraHeader}>
					<Text style={styles.cameraTitle}>Titel</Text>
					<Text style={styles.cameraSubtitle}>
						Positionera fraktetiketten inom ramen och tryck på
						knappen nedanför för att ta en bild.
					</Text>
				</View>

				<View style={styles.cameraControls}>
					<TouchableOpacity
						style={styles.cancelButton}
						onPress={() => setCameraOpen(false)}
					>
						<Text style={styles.secondaryButtonText}>Avbryt</Text>
					</TouchableOpacity>

					<TouchableOpacity
						style={styles.captureButton}
						onPress={takePhoto}
					>
						<View style={styles.captureInner} />
					</TouchableOpacity>
				</View>
			</View>
		);
	}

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
							<Text style={styles.title}>Ta emot paket</Text>
							<Text style={styles.subtitle}>
								Registrera mottagna paket och skicka notiser
								till kunder.
							</Text>
						</View>
					</View>

					{/* CAMERA CARD */}
					<View style={styles.glassCard}>
						{photoUri ? (
							<Image
								source={require("../../assets/testbilder/frakt.jpg")}
								style={styles.preview}
								resizeMode="contain"
							/>
						) : (
							<View style={styles.cameraPlaceholder}>
								<Text style={styles.scanIcon}>▦</Text>
								<Text style={styles.placeholderTitle}>
									Redo att skanna fraktetikett
								</Text>
								<Text style={styles.muted}>
									Ta en bild av fraktetiketten för att läsa av
									kundens e-postadress.
								</Text>
							</View>
						)}

						{isReading && (
							<Text style={styles.statusText}>
								Läser etikett...
							</Text>
						)}

						{!!ocrStatus && !isReading && (
							<View style={styles.statusRow}>
								<View
									style={[
										styles.statusDot,
										{
											backgroundColor: email
												? COLORS.success
												: COLORS.amber,
										},
									]}
								/>
								<Text style={styles.statusText}>
									{ocrStatus}
								</Text>
							</View>
						)}

						{photoUri && (
							<>
								<Text style={styles.fieldLabel}>
									KUNDENS E-POSTADRESS
								</Text>
								<TextInput
									style={styles.emailInput}
									value={email}
									onChangeText={setEmail}
									placeholder="customer@example.com"
									placeholderTextColor={COLORS.muted}
									keyboardType="email-address"
									autoCapitalize="none"
									autoCorrect={false}
								/>

								<TouchableOpacity
									style={[
										styles.primaryButton,
										!email.trim() && styles.disabledButton,
									]}
									onPress={addToDispatchList}
									disabled={!email.trim() || isReading}
								>
									<Text style={styles.primaryButtonText}>
										+ Lägg till i listan
									</Text>
								</TouchableOpacity>
							</>
						)}

						<TouchableOpacity
							style={styles.secondaryButton}
							onPress={() => {
								setPhotoUri(null);
								setEmail("");
								setOcrStatus("");
								setCameraOpen(true);
							}}
							disabled={isReading}
						>
							<Text style={styles.secondaryButtonText}>
								Öppna kamera
							</Text>
						</TouchableOpacity>
					</View>

					{/* DISPATCH LIST */}
					<View style={styles.listHeader}>
						<View>
							<Text style={styles.cardTitle}>Notis lista</Text>
							<Text style={styles.muted}>
								Paket som ska skickas notiser om
							</Text>
						</View>

						<View style={styles.countBadge}>
							<Text style={styles.countText}>
								{dispatchList.length}
							</Text>
						</View>
					</View>

					<View style={styles.glassCard}>
						{dispatchList.length === 0 ? (
							<View style={styles.emptyState}>
								<Text style={styles.emptyIcon}>□</Text>
								<Text style={styles.emptyTitle}>
									Inga paket tillagda
								</Text>
								<Text style={styles.muted}>
									Scannade e-postadresser kommer att visas
									här.
								</Text>
							</View>
						) : (
							dispatchList.map((address, index) => (
								<View key={`${address}-${index}`}>
									{index > 0 && (
										<View style={styles.separator} />
									)}

									<View style={styles.packageRow}>
										<View style={styles.packageIcon}>
											<Text
												style={styles.packageIconText}
											>
												✉
											</Text>
										</View>

										<View style={styles.flex}>
											<Text style={styles.packageNumber}>
												PACKAGE #
												{String(index + 1).padStart(
													3,
													"0",
												)}
											</Text>
											<Text style={styles.emailText}>
												{address}
											</Text>
										</View>

										<TouchableOpacity
											style={styles.removeButton}
											onPress={() =>
												removeFromDispatchList(index)
											}
										>
											<Text style={styles.removeText}>
												×
											</Text>
										</TouchableOpacity>
									</View>
								</View>
							))
						)}
					</View>

					{/* SEND AREA */}
					<View style={styles.sendCard}>
						<View style={styles.sendInfo}>
							<Text style={styles.cardTitle}>
								Redo att skicka notiser?
							</Text>
							<Text style={styles.muted}>
								{dispatchList.length} paket(i) i kön
							</Text>
						</View>

						<TouchableOpacity
							style={[
								styles.sendButton,
								dispatchList.length === 0 &&
									styles.disabledButton,
							]}
							disabled={dispatchList.length === 0}
						>
							<Text style={styles.sendButtonText}>
								Skicka notiser
							</Text>
							<Text style={styles.sendArrow}>→</Text>
						</TouchableOpacity>

						<Text style={styles.sendNote}>
							Skickar notiser till alla e-postadresser i listan.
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
		paddingBottom: 36,
		gap: 20,
	},
	flex: {
		flex: 1,
	},
	header: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		paddingVertical: 12,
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
	glassCard: {
		backgroundColor: COLORS.glass,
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
	sectionIcon: {
		width: 40,
		height: 40,
		borderRadius: 12,
		backgroundColor: "rgba(245,181,68,0.12)",
		alignItems: "center",
		justifyContent: "center",
	},
	amberIcon: {
		color: COLORS.amber,
		fontSize: 25,
	},
	cardTitle: {
		color: COLORS.text,
		fontSize: 16,
		fontWeight: "700",
	},
	muted: {
		color: COLORS.muted,
		fontSize: 12,
		lineHeight: 18,
	},
	cameraPlaceholder: {
		minHeight: 170,
		borderRadius: 14,
		borderWidth: 1,
		borderColor: COLORS.border,
		borderStyle: "dashed",
		backgroundColor: "rgba(255,255,255,0.025)",
		alignItems: "center",
		justifyContent: "center",
		gap: 8,
	},
	scanIcon: {
		color: COLORS.amber,
		fontSize: 42,
	},
	placeholderTitle: {
		color: COLORS.text,
		fontSize: 15,
		fontWeight: "600",
	},
	preview: {
		width: "100%",
		height: 190,
		borderRadius: 12,
		backgroundColor: COLORS.surface,
	},
	statusRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
	},
	statusDot: {
		width: 7,
		height: 7,
		borderRadius: 4,
	},
	statusText: {
		color: COLORS.success,
		fontSize: 12,
	},
	fieldLabel: {
		color: COLORS.muted,
		fontSize: 10,
		fontWeight: "700",
		letterSpacing: 1.5,
	},
	emailInput: {
		backgroundColor: "rgba(255,255,255,0.045)",
		borderWidth: 1,
		borderColor: COLORS.border,
		borderRadius: 12,
		padding: 14,
		color: COLORS.text,
		fontSize: 14,
	},
	primaryButton: {
		backgroundColor: COLORS.amber,
		borderRadius: 12,
		padding: 16,
		alignItems: "center",
	},
	primaryButtonText: {
		color: "#171717",
		fontSize: 14,
		fontWeight: "800",
	},
	secondaryButton: {
		backgroundColor: COLORS.surfaceLight,
		borderWidth: 1,
		borderColor: COLORS.border,
		borderRadius: 12,
		padding: 15,
		alignItems: "center",
	},
	secondaryButtonText: {
		color: COLORS.text,
		fontSize: 14,
		fontWeight: "600",
	},
	disabledButton: {
		opacity: 0.35,
	},
	listHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	countBadge: {
		minWidth: 34,
		height: 34,
		borderRadius: 12,
		backgroundColor: "rgba(245,181,68,0.13)",
		borderWidth: 1,
		borderColor: "rgba(245,181,68,0.25)",
		alignItems: "center",
		justifyContent: "center",
		paddingHorizontal: 8,
	},
	countText: {
		color: COLORS.amber,
		fontWeight: "800",
	},
	emptyState: {
		alignItems: "center",
		paddingVertical: 22,
		gap: 8,
	},
	emptyIcon: {
		color: COLORS.muted,
		fontSize: 32,
	},
	emptyTitle: {
		color: COLORS.text,
		fontSize: 14,
		fontWeight: "600",
	},
	packageRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
		paddingVertical: 5,
	},
	packageIcon: {
		width: 38,
		height: 38,
		borderRadius: 11,
		backgroundColor: "rgba(245,181,68,0.10)",
		alignItems: "center",
		justifyContent: "center",
	},
	packageIconText: {
		color: COLORS.amber,
		fontSize: 18,
	},
	packageNumber: {
		color: COLORS.amber,
		fontSize: 9,
		fontWeight: "700",
		letterSpacing: 1,
		marginBottom: 4,
	},
	emailText: {
		color: COLORS.text,
		fontSize: 12,
	},
	removeButton: {
		width: 32,
		height: 32,
		borderRadius: 10,
		backgroundColor: "rgba(232,121,121,0.10)",
		alignItems: "center",
		justifyContent: "center",
	},
	removeText: {
		color: COLORS.danger,
		fontSize: 22,
	},
	separator: {
		height: 1,
		backgroundColor: COLORS.border,
		marginVertical: 12,
	},
	sendCard: {
		backgroundColor: COLORS.surface,
		borderWidth: 1,
		borderColor: "rgba(245,181,68,0.20)",
		borderRadius: 20,
		padding: 16,
		gap: 14,
	},
	sendInfo: {
		gap: 4,
	},
	sendButton: {
		flexDirection: "row",
		justifyContent: "center",
		alignItems: "center",
		gap: 10,
		backgroundColor: COLORS.amber,
		borderRadius: 12,
		padding: 16,
	},
	sendButtonText: {
		color: "#171717",
		fontWeight: "800",
		fontSize: 14,
	},
	sendArrow: {
		color: "#171717",
		fontSize: 18,
		fontWeight: "800",
	},
	sendNote: {
		color: COLORS.muted,
		fontSize: 10,
		textAlign: "center",
	},
	cameraContainer: {
		flex: 1,
		backgroundColor: "#08090A",
	},
	camera: {
		flex: 1,
	},
	cameraHeader: {
		position: "absolute",
		top: 65,
		left: 20,
		right: 20,
		backgroundColor: "rgba(17,18,20,0.8)",
		borderRadius: 14,
		padding: 16,
		borderWidth: 1,
		borderColor: COLORS.border,
	},
	cameraTitle: {
		color: COLORS.text,
		fontSize: 18,
		fontWeight: "700",
	},
	cameraSubtitle: {
		color: COLORS.muted,
		fontSize: 12,
		marginTop: 5,
	},
	cameraControls: {
		flexDirection: "row",
		justifyContent: "space-around",
		alignItems: "center",
		padding: 25,
		backgroundColor: "#08090A",
	},
	cancelButton: {
		padding: 14,
		borderRadius: 12,
		backgroundColor: COLORS.surfaceLight,
		borderWidth: 1,
		borderColor: COLORS.border,
	},
	captureButton: {
		width: 72,
		height: 72,
		borderRadius: 36,
		borderWidth: 3,
		borderColor: COLORS.amber,
		alignItems: "center",
		justifyContent: "center",
	},
	captureInner: {
		width: 56,
		height: 56,
		borderRadius: 28,
		backgroundColor: COLORS.amber,
	},
});
