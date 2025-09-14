import React, { useState } from "react";
import { View, Box, Text, Card, Colors, VStack, Divider, ScrollView, Button, OverlaySpinner, HStack, Icon } from 'react-native-native-ui';
import Markdown from 'react-native-markdown-display';
import { useSessionAPI } from "../api/ApiHooks";
import axios from "axios";
import { firestore, auth } from "../FirebaseConfig.web";
import { deleteDoc, doc } from 'firebase/firestore';

// Function to format text conversations from call summaries
function formatTextConversation(summary: string): string[] {
	if (!summary) return [];
	
	// Split by lines and filter out empty lines
	const lines = summary.split('\n').filter((line: string) => line.trim());
	
	// Process each line to create conversation format
	const conversation: string[] = [];
	
	lines.forEach((line: string) => {
		const trimmedLine = line.trim();
		if (!trimmedLine) return;
		
		// Check if line contains conversation markers
		if (trimmedLine.includes('Customer:') || trimmedLine.includes('Representative:')) {
			// Split by the colon and format properly
			const parts = trimmedLine.split(':');
			if (parts.length >= 2) {
				const speaker = parts[0].trim();
				const message = parts.slice(1).join(':').trim();
				conversation.push(`${speaker}: ${message}`);
			}
		} else if (trimmedLine.includes('**') || trimmedLine.includes('•') || trimmedLine.includes('-')) {
			// This looks like a summary point, format it nicely
			conversation.push(`📋 ${trimmedLine.replace(/^\s*[-•]\s*/, '').replace(/\*\*/g, '')}`);
		} else if (trimmedLine.includes('Quoted prices') || trimmedLine.includes('Service details') || 
				   trimmedLine.includes('Timeline') || trimmedLine.includes('Special requirements') ||
				   trimmedLine.includes('Negotiation points')) {
			// This is a summary section header, format as summary
			conversation.push(`📋 ${trimmedLine}`);
		} else if (trimmedLine.length > 15 && !trimmedLine.includes('format') && !trimmedLine.includes('Format')) {
			// Regular text that looks like conversation, assume it's from the representative
			conversation.push(`Representative: ${trimmedLine}`);
		}
	});
	
	return conversation;
}

// Parse exact conversation from transcript text
function formatConversationFromTranscript(transcript: any): string[] {
	if (!transcript) return [];
	
	// Ensure transcript is a string
	let transcriptStr: string;
	if (typeof transcript === 'string') {
		transcriptStr = transcript;
	} else if (typeof transcript === 'object' && transcript !== null) {
		// If it's an object, try to extract text content
		transcriptStr = transcript.text || transcript.content || transcript.transcript || JSON.stringify(transcript);
	} else {
		// Convert to string as fallback
		transcriptStr = String(transcript);
	}
	
	// Handle empty or placeholder text
	if (!transcriptStr || transcriptStr.trim() === '' || transcriptStr === 'No transcript available') {
		return [];
	}

	const lines = transcriptStr.split('\n').filter((line: string) => line.trim());
	const conversation: string[] = [];

	lines.forEach((line: string) => {
		const trimmedLine = line.trim();
		if (!trimmedLine) return;

		// Handle bolded speaker like **Customer:** or **Representative:**
		let boldMatch = trimmedLine.match(/^\*\*(Customer|Representative|Agent|Mover|Vendor)\s*:\s*\*\*\s*/i);
		if (boldMatch) {
			const speakerRaw = boldMatch[1].toLowerCase();
			const speaker = speakerRaw === 'customer' ? 'Customer' : 'Representative';
			const message = trimmedLine.replace(boldMatch[0], '').replace(/\*\*/g, '').trim();
			conversation.push(`${speaker}: ${message}`);
			return;
		}

		// Non-bold speaker like Customer: or Representative:
		const speakerMatch = trimmedLine.match(/^(Customer|Representative|Agent|Mover|Vendor)\s*:\s*/i);
		if (speakerMatch) {
			const prefix = speakerMatch[0];
			const roleRaw = speakerMatch[1].toLowerCase();
			const speaker = roleRaw === 'customer' ? 'Customer' : 'Representative';
			const message = trimmedLine.substring(prefix.length).replace(/\*\*/g, '').trim();
			conversation.push(`${speaker}: ${message}`);
			return;
		}

		// If it's a long sentence without a prefix, assume representative speech
		if (trimmedLine.length > 15) {
			conversation.push(`Representative: ${trimmedLine.replace(/\*\*/g, '')}`);
		}
	});

	return conversation;
}

// Parse summary/bullets from summary text
function formatSummaryFromText(summary: any): string[] {
	if (!summary) return [];
	
	// Ensure summary is a string
	let summaryStr: string;
	if (typeof summary === 'string') {
		summaryStr = summary;
	} else if (typeof summary === 'object' && summary !== null) {
		// If it's an object, try to extract text content
		summaryStr = summary.text || summary.content || summary.summary || JSON.stringify(summary);
	} else {
		// Convert to string as fallback
		summaryStr = String(summary);
	}
	
	// Handle empty or placeholder text
	if (!summaryStr || summaryStr.trim() === '' || summaryStr === 'No summary available') {
		return [];
	}

	const lines = summaryStr.split('\n').filter((line: string) => line.trim());
	const items: string[] = [];

	lines.forEach((line: string) => {
		const trimmedLine = line.trim();
		if (!trimmedLine) return;

		// Bullet markers or section headers
		if (/^(\-|•|\d+\.|\*)\s+/.test(trimmedLine) || /:$/i.test(trimmedLine)) {
			items.push(`📋 ${trimmedLine.replace(/^\s*(\-|•|\d+\.|\*)\s*/, '').replace(/\*\*/g, '')}`);
			return;
		}

		// Plain lines that look like summary statements
		if (trimmedLine.length > 5 && !trimmedLine.includes('Customer:') && !trimmedLine.includes('Representative:')) {
			items.push(`📋 ${trimmedLine.replace(/\*\*/g, '')}`);
		}
	});

	return items;
}

interface CallConversationProps {
	provider: any;
	conversation: string[];
	summary: string[];
	summaryText?: string;
	isActive?: boolean;
}

function CallConversationCard({ provider, conversation, summary, summaryText, isActive = false }: CallConversationProps) {
	const [expanded, setExpanded] = useState(false);
	const [showSummary, setShowSummary] = useState(false);
	
	return (
		<Card style={{ 
			marginBottom: 16,
			borderColor: isActive ? Colors.primary : Colors.grey,
			borderWidth: isActive ? 2 : 1,
		}}>
			<VStack space={12}>
				<HStack style={{ alignItems: 'center', justifyContent: 'space-between' }}>
					<HStack style={{ alignItems: 'center', flex: 1 }}>
						<View style={{
							width: 40,
							height: 40,
							borderRadius: 20,
							backgroundColor: isActive ? Colors.success : Colors.grey,
							alignItems: 'center',
							justifyContent: 'center'
						}}>
							<Icon 
								name={isActive ? "phone" : "phone-check"} 
								size={20} 
								color={Colors.white} 
							/>
						</View>
						<View style={{ marginLeft: 12, flex: 1 }}>
							<Text variant="subtitle" style={{ fontWeight: 'bold' }}>
								{provider.name}
							</Text>
							<Text style={{ fontSize: 12, color: Colors.grey }}>
								{provider.phone || provider.contact}
							</Text>
						</View>
					</HStack>
					
					{isActive && (
						<View style={{
							paddingHorizontal: 8,
							paddingVertical: 4,
							backgroundColor: Colors.success,
							borderRadius: 12
						}}>
							<Text style={{ color: Colors.white, fontSize: 10, fontWeight: 'bold' }}>
								LIVE
							</Text>
						</View>
					)}
				</HStack>

				{conversation && conversation.length > 0 && (
					<View>
						<HStack style={{ alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
							<Button 
								variant="ghost" 
								onPress={() => setExpanded(!expanded)}
								style={{ flex: 1 }}
							>
								<HStack style={{ alignItems: 'center' }}>
									<Icon 
										name={expanded ? "chevron-up" : "chevron-down"} 
										size={16} 
									/>
									<Text style={{ marginLeft: 4 }}>
										{expanded ? 'Hide' : 'Show'} Details
									</Text>
								</HStack>
							</Button>
							
							{expanded && (
								<HStack style={{ alignItems: 'center' }}>
									<Button 
										variant={!showSummary ? "solid" : "ghost"}
										onPress={() => setShowSummary(false)}
										style={{ marginRight: 8, paddingHorizontal: 12, paddingVertical: 4 }}
									>
										<Text style={{ fontSize: 12 }}>
											Conversation
										</Text>
									</Button>
									<Button 
										variant={showSummary ? "solid" : "ghost"}
										onPress={() => setShowSummary(true)}
										style={{ paddingHorizontal: 12, paddingVertical: 4 }}
									>
										<Text style={{ fontSize: 12 }}>
											Summary
										</Text>
									</Button>
								</HStack>
							)}
						</HStack>
						
						{expanded && (
							<View style={{ 
								backgroundColor: Colors.background,
								borderRadius: 8,
								padding: 12,
								marginTop: 8
							}}>
								<ScrollView style={{ maxHeight: 300 }}>
									{!showSummary ? (
										// Show conversation
										conversation.length > 0 ? conversation.map((message, index) => {
											const isCustomer = message.startsWith('Customer:');
											const isRepresentative = message.startsWith('Representative:');
											const isSummary = message.startsWith('📋');
											
											return (
												<View key={index} style={{ 
													marginBottom: 8,
													alignItems: isCustomer ? 'flex-end' : 'flex-start'
												}}>
													<View style={{
														backgroundColor: isCustomer ? Colors.primary : 
																		isSummary ? Colors.warning + '20' : Colors.light,
														padding: 8,
														borderRadius: 12,
														maxWidth: '85%',
														borderLeftWidth: isSummary ? 3 : 0,
														borderLeftColor: isSummary ? Colors.warning : 'transparent'
													}}>
														<Text style={{ 
															color: isCustomer ? Colors.white : 
																   isSummary ? Colors.warning : Colors.black,
															fontSize: 12,
															fontWeight: isSummary ? '500' : 'normal'
														}}>
															{message.replace(/^(Customer:|Representative:)/, '')}
														</Text>
													</View>
												</View>
											);
										}) : (
											// No conversation data available
											<View style={{ alignItems: 'center', padding: 24 }}>
												<Icon name="chat-off" size={32} color={Colors.grey} />
												<Text style={{ color: Colors.grey, marginTop: 8, textAlign: 'center' }}>
													{isActive ? 'Call in progress...' : 'No conversation data available'}
												</Text>
											</View>
										)
									) : (
										// Show summary
										<View>
											<Text style={{ 
												fontSize: 14, 
												fontWeight: '500', 
												marginBottom: 12,
												color: Colors.primary
											}}>
												Negotiation Summary
											</Text>
											{(summaryText && summaryText.trim().length > 0 && summaryText !== 'No summary available') ? (
												<Markdown style={{ body: { fontSize: 13, lineHeight: 18 } }}>
													{summaryText}
												</Markdown>
											) : summary.length > 0 ? (
												<Markdown style={{ body: { fontSize: 13, lineHeight: 18 } }}>
													{summary.map(s => `- ${s.replace(/^📋\s*/, '')}`).join('\n')}
												</Markdown>
											) : (
												<View style={{ alignItems: 'center', padding: 16 }}>
													<Icon name="file-text-off" size={24} color={Colors.grey} />
													<Text style={{ color: Colors.grey, marginTop: 4, textAlign: 'center', fontSize: 12 }}>
														{isActive ? 'Summary will be available after call completion' : 'No summary available'}
													</Text>
												</View>
											)}
										</View>
									)}
								</ScrollView>
							</View>
						)}
					</View>
				)}

				{isActive && (
					<View style={{ alignItems: 'center', padding: 16 }}>
						<View style={{
							width: 60,
							height: 60,
							borderRadius: 30,
							backgroundColor: Colors.success,
							alignItems: 'center',
							justifyContent: 'center',
							marginBottom: 8
						}}>
							<Icon name="phone" size={24} color={Colors.white} />
						</View>
						<Text style={{ fontSize: 12, color: Colors.grey }}>
							AI is negotiating...
						</Text>
					</View>
				)}
			</VStack>
			
			{isActive && <OverlaySpinner message={`Negotiating with ${provider.name}...`} />}
		</Card>
	);
}

export default function CallingScreen() {
    const { session } = useSessionAPI();
    const [isStartingNew, setIsStartingNew] = useState(false);

    const handleStartNewNegotiation = async () => {
        setIsStartingNew(true);
        try {
            const userId = auth.currentUser?.uid;
            if (!userId) return;

            // Reset the user's session in Firestore
            await deleteDoc(doc(firestore, 'users', userId));
            
            // Also call the API to create a new session
            await axios.get(`${globalThis.BASE_URL}/api/chat/new`);
            
            // The component will automatically re-render when Firestore updates
        } catch (error) {
            console.error('Error starting new negotiation:', error);
        } finally {
            setIsStartingNew(false);
        }
    };

    if (!session)
        return <OverlaySpinner />;

    return (
        <View style={{ flex: 1 }}>
			{/* Completion Status */}
            {session.status == 'completed' && (
				<Card style={{ 
					marginBottom: 20, 
					backgroundColor: Colors.success + '10',
					borderColor: Colors.success,
					borderWidth: 1
				}}>
					<HStack style={{ alignItems: 'center' }}>
						<Icon name="check-circle" size={32} color={Colors.success} />
						<View style={{ marginLeft: 12, flex: 1 }}>
							<Text variant="heading" style={{ color: Colors.success }}>
								Negotiation Complete!
							</Text>
							<Text style={{ color: Colors.grey, marginTop: 4 }}>
								Here are your best options:
							</Text>
						</View>
					</HStack>
					
					{session.recommendation && (
						<View style={{ 
							marginTop: 16,
							padding: 16,
							backgroundColor: Colors.white,
							borderRadius: 8
						}}>
							<Markdown style={{
								body: { fontSize: 14, lineHeight: 20 }
							}}>
								{session.recommendation}
							</Markdown>
						</View>
					)}
				</Card>
			)}

			{/* Active Negotiation Status */}
			{session.status == 'negotiating' && (
				<Card style={{ 
					marginBottom: 20,
					backgroundColor: Colors.warning + '10',
					borderColor: Colors.warning,
					borderWidth: 1
				}}>
					<HStack style={{ alignItems: 'center' }}>
						<Icon name="chat-processing" size={24} color={Colors.warning} />
						<View style={{ marginLeft: 12 }}>
							<Text variant="subtitle" style={{ color: Colors.warning, fontWeight: 'bold' }}>
								AI is Negotiating
							</Text>
							<Text style={{ color: Colors.grey, fontSize: 12 }}>
								Contacting service providers to get you the best deals...
							</Text>
						</View>
					</HStack>
				</Card>
			)}

			{/* Call Results */}
			<Card>
				<VStack space={16}>
					<HStack style={{ alignItems: 'center' }}>
						<Icon name="chat" size={20} color={Colors.primary} />
						<Text variant="subtitle" style={{ marginLeft: 8, color: Colors.primary }}>
							Negotiation Results & Conversations
						</Text>
					</HStack>

					{(!session.movers || session.movers.length === 0) && (
						<View style={{ alignItems: 'center', padding: 32 }}>
							<Icon name="chat-off" size={48} color={Colors.grey} />
							<Text style={{ color: Colors.grey, marginTop: 8 }}>
								No negotiations started yet
							</Text>
						</View>
					)}

					{session.movers && session.movers.map((provider: any, index: number) => {
						const isActive = session.status === 'negotiating' && 
							session.callSummaries && 
							session.callSummaries.length === index;
						
						// Parse conversation from transcripts and summary from call summaries
						const transcriptData = session.transcripts && session.transcripts[index] ? session.transcripts[index] : null;
						const conversation = transcriptData ? formatConversationFromTranscript(transcriptData) : [];
						const summaryData = session.callSummaries && session.callSummaries[index] ? session.callSummaries[index] : null;
						const summary = summaryData ? formatSummaryFromText(summaryData) : [];
						
						// Extract string representation for summary display
						const summaryText = typeof summaryData === 'string' ? summaryData : 
							(typeof summaryData === 'object' && summaryData !== null ? 
								((summaryData as any)?.text || (summaryData as any)?.content || (summaryData as any)?.summary || JSON.stringify(summaryData)) : 
								String(summaryData || ''));

						return (
							<CallConversationCard
								key={index}
								provider={provider}
								conversation={conversation}
								summary={summary}
								summaryText={summaryText}
								isActive={isActive}
							/>
						);
					})}
				</VStack>
			</Card>

			{/* Action Buttons */}
			{session.status == 'completed' && (
				<Card style={{ marginTop: 20 }}>
					<VStack space={12}>
						<Text variant="subtitle">What's next?</Text>
						<HStack space={12}>
							<Button 
								variant="solid"
								onPress={handleStartNewNegotiation}
								disabled={isStartingNew}
								style={{ flex: 1 }}
							>
								<HStack style={{ alignItems: 'center' }}>
									{isStartingNew ? (
										<>
											<Icon name="loading" size={16} color={Colors.white} />
											<Text style={{ marginLeft: 4, color: Colors.white }}>
												Starting...
											</Text>
										</>
									) : (
										<>
											<Icon name="plus" size={16} color={Colors.white} />
											<Text style={{ marginLeft: 4, color: Colors.white }}>
												New Negotiation
											</Text>
										</>
									)}
								</HStack>
							</Button>
							<Button 
								variant="outline"
								style={{ flex: 1 }}
							>
								<HStack style={{ alignItems: 'center' }}>
									<Icon name="share" size={16} color={Colors.primary} />
									<Text style={{ marginLeft: 4, color: Colors.primary }}>
										Share Results
									</Text>
								</HStack>
							</Button>
						</HStack>
					</VStack>
				</Card>
			)}
        </View>
    );
}
