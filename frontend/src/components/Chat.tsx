import React, { useState } from "react";
import { View, Box, Text, Card, Colors, VStack, Divider, ScrollView, Input, Button, HStack, Icon } from 'react-native-native-ui';
import Markdown from 'react-native-markdown-display';
import { useChatAPI, useSessionAPI } from "../api/ApiHooks";
import { firestore, auth } from "../FirebaseConfig.web";
import { deleteDoc, doc } from 'firebase/firestore';

function MessageBox({ isIncoming = false, message = 'Test message', showAvatar = false })
{
	return (
		<View
			style={{ 
				alignItems: isIncoming ? 'flex-start' : 'flex-end',
				marginVertical: 8
			}}
		>
			<HStack style={{ 
				maxWidth: '85%',
				alignItems: 'flex-end',
				flexDirection: isIncoming ? 'row' : 'row-reverse',
				width: '100%'
			}}>
				{showAvatar && (
					<View style={{
						width: 40,
						height: 40,
						borderRadius: 20,
						backgroundColor: isIncoming ? Colors.primary : Colors.secondary,
						alignItems: 'center',
						justifyContent: 'center',
						marginHorizontal: 8
					}}>
						{isIncoming ? (
							<Icon name="robot" size={20} color={Colors.white} />
						) : (
							<Icon name="account" size={20} color={Colors.white} />
						)}
					</View>
				)}
				<View style={{
					backgroundColor: isIncoming ? Colors.light : Colors.primary,
					padding: 16,
					borderRadius: 20,
					marginLeft: isIncoming && !showAvatar ? 48 : 0,
					marginRight: !isIncoming && !showAvatar ? 48 : 0,
					flex: 1
				}}>
					{!isIncoming && (
						<Text style={{ 
							color: Colors.white,
							flexWrap: 'wrap'
						}}>
							{message}
						</Text>
					)}
					{isIncoming && (
						<View style={{ flex: 1 }}>
							<Markdown style={{
								body: { 
									color: Colors.black, 
									fontSize: 14, 
									lineHeight: 20,
									flexWrap: 'wrap',
									maxWidth: '100%'
								}
							}}>
								{message}
							</Markdown>
						</View>
					)}
				</View>
			</HStack>
		</View>
	)
}

function ServiceCategorySelector({ onSelectService }: { onSelectService: (service: string) => void }) {
	const serviceCategories = [
		{ 
			title: 'Moving & Relocation', 
			icon: 'truck', 
			color: '#3498db',
			gradient: 'linear-gradient(135deg, #3498db, #2980b9)',
			examples: ['Local moving', 'Long distance', 'Packing services', 'Storage']
		},
		{ 
			title: 'Telecom & Internet', 
			icon: 'phone', 
			color: '#e74c3c',
			gradient: 'linear-gradient(135deg, #e74c3c, #c0392b)',
			examples: ['Internet plans', 'Mobile plans', 'TV packages', 'Bundle deals']
		},
		{ 
			title: 'Insurance', 
			icon: 'shield-check', 
			color: '#2ecc71',
			gradient: 'linear-gradient(135deg, #2ecc71, #27ae60)',
			examples: ['Auto insurance', 'Home insurance', 'Health insurance', 'Life insurance']
		},
		{ 
			title: 'Home Services', 
			icon: 'wrench', 
			color: '#f39c12',
			gradient: 'linear-gradient(135deg, #f39c12, #e67e22)',
			examples: ['Repairs', 'Cleaning', 'HVAC', 'Plumbing']
		},
		{ 
			title: 'Auto Services', 
			icon: 'car', 
			color: '#e67e22',
			gradient: 'linear-gradient(135deg, #e67e22, #d35400)',
			examples: ['Car repairs', 'Oil changes', 'Tire services', 'Car rentals']
		},
		{ 
			title: 'Healthcare', 
			icon: 'medical-bag', 
			color: '#9b59b6',
			gradient: 'linear-gradient(135deg, #9b59b6, #8e44ad)',
			examples: ['Medical bills', 'Dental services', 'Prescription costs', 'Lab tests']
		},
		{ 
			title: 'Education', 
			icon: 'school', 
			color: '#1abc9c',
			gradient: 'linear-gradient(135deg, #1abc9c, #16a085)',
			examples: ['Tuition fees', 'Training courses', 'Certification programs', 'Textbooks']
		},
		{ 
			title: 'Pet Services', 
			icon: 'dog', 
			color: '#795548',
			gradient: 'linear-gradient(135deg, #795548, #5d4037)',
			examples: ['Veterinary care', 'Pet grooming', 'Pet training', 'Pet boarding']
		},
		{ 
			title: 'Utilities', 
			icon: 'lightning-bolt', 
			color: '#607d8b',
			gradient: 'linear-gradient(135deg, #607d8b, #455a64)',
			examples: ['Electricity', 'Gas', 'Water', 'Waste management']
		}
	];

	return (
		<Card style={{ 
			marginBottom: 24,
			backgroundColor: '#f8f9fa',
			borderRadius: 16,
			overflow: 'hidden'
		}}>
			<View style={{
				background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
				padding: 20
			}}>
				<VStack space={20}>
					<View style={{ textAlign: 'center' }}>
						<Text style={{ 
							color: '#2c3e50', 
							fontSize: 20, 
							fontWeight: 'bold',
							textAlign: 'center',
							marginBottom: 8
						}}>
							Quick Start
						</Text>
						<Text style={{ 
							color: '#7f8c8d', 
							fontSize: 14,
							textAlign: 'center'
						}}>
							Choose a service category to get started
						</Text>
					</View>
					
					<View style={{ 
						flexDirection: 'row', 
						flexWrap: 'wrap', 
						justifyContent: 'space-between',
						gap: 12
					}}>
						{serviceCategories.map((category, index) => (
							<Button
								key={index}
								variant="ghost"
								onPress={() => onSelectService(`I need help with ${category.title.toLowerCase()}`)}
								style={{
									width: '48%',
									marginBottom: 12,
									borderRadius: 12,
									overflow: 'hidden',
									backgroundColor: 'white',
									shadowColor: '#000',
									shadowOffset: { width: 0, height: 2 },
									shadowOpacity: 0.1,
									shadowRadius: 4,
									elevation: 2,
									borderWidth: 0
								}}
							>
								<View style={{
									background: category.gradient,
									padding: 16,
									alignItems: 'center',
									minHeight: 100,
									justifyContent: 'center'
								}}>
									<VStack style={{ alignItems: 'center' }}>
										<View style={{
											width: 48,
											height: 48,
											borderRadius: 24,
											backgroundColor: 'rgba(255, 255, 255, 0.2)',
											alignItems: 'center',
											justifyContent: 'center',
											marginBottom: 8
										}}>
											<Icon name={category.icon} size={24} color="white" />
										</View>
										<Text style={{ 
											color: 'white', 
											fontSize: 12, 
											fontWeight: 'bold',
											textAlign: 'center',
											marginBottom: 4
										}}>
											{category.title}
										</Text>
										<Text style={{ 
											color: 'rgba(255, 255, 255, 0.8)', 
											fontSize: 9, 
											textAlign: 'center',
											lineHeight: 12
										}}>
											{category.examples.slice(0, 2).join(' • ')}
										</Text>
									</VStack>
								</View>
							</Button>
						))}
					</View>
				</VStack>
			</View>
		</Card>
	);
}

function AIWelcomeSection() {
	return (
		<Card style={{ 
			marginBottom: 20, 
			borderColor: Colors.primary,
			borderWidth: 1
		}}>
			<VStack space={16}>
				<HStack style={{ alignItems: 'center', justifyContent: 'center' }}>
					<Icon name="robot" size={32} color={Colors.primary} />
					<View style={{ marginLeft: 12 }}>
						<Text variant="heading" style={{ color: Colors.primary, fontSize: 24 }}>
							ServiceSaver AI
						</Text>
						<Text style={{ color: Colors.grey, fontSize: 12 }}>
							Your Personal Negotiation Assistant
						</Text>
					</View>
				</HStack>
				
				<View style={{ 
					backgroundColor: Colors.white,
					borderRadius: 12,
					padding: 16,
					borderLeftWidth: 4,
					borderLeftColor: Colors.primary
				}}>
					<Text style={{ fontSize: 14, lineHeight: 22, color: Colors.black }}>
						I'm your AI negotiation assistant for ANY service! From moving and utilities to 
						insurance, healthcare, auto services, and more - I'll create personalized strategies 
						and negotiate on your behalf to get you the best deals possible.
					</Text>
				</View>

				<HStack style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
					{[
						{ icon: 'truck', text: 'Moving', color: Colors.primary },
						{ icon: 'phone', text: 'Telecom', color: Colors.secondary },
						{ icon: 'shield-check', text: 'Insurance', color: Colors.success },
						{ icon: 'wrench', text: 'Home Services', color: Colors.warning },
						{ icon: 'car', text: 'Auto Services', color: Colors.error },
						{ icon: 'medical-bag', text: 'Healthcare', color: '#9C27B0' },
						{ icon: 'school', text: 'Education', color: '#FF9800' },
						{ icon: 'store', text: 'Retail', color: '#607D8B' }
					].map((item, index) => (
						<View key={index} style={{ 
							alignItems: 'center', 
							padding: 2,
							flex: 1,
							maxWidth: 70,
							minWidth: 50
						}}>
							<Icon name={item.icon} size={20} color={item.color} />
							<Text style={{ 
								fontSize: 9, 
								textAlign: 'center', 
								marginTop: 2,
								color: Colors.grey,
								lineHeight: 10
							}}>
								{item.text}
							</Text>
						</View>
					))}
				</HStack>
			</VStack>
		</Card>
	);
}

export default function ChatScreen() {

	const [prompt, setPrompt] = useState('');
	const [isStartingOver, setIsStartingOver] = useState(false);
	const [selectedServiceCategory, setSelectedServiceCategory] = useState<string | null>(null);
	const { messages, addMessage } = useChatAPI();
	const { session } = useSessionAPI();

	const handleServiceSelect = (serviceText: string) => {
		// Extract service category from the text
		const categoryMap: Record<string, string> = {
			'moving & relocation': 'movers',
			'telecom & internet': 'telecom',
			'insurance': 'insurance',
			'home services': 'home_services',
			'auto services': 'auto_services',
			'healthcare': 'healthcare',
			'education': 'education',
			'pet services': 'pet_services',
			'utilities': 'finance' // Utilities can be grouped under finance for now
		};
		
		const selectedCategory = serviceText.toLowerCase().replace('i need help with ', '');
		const serviceKey = categoryMap[selectedCategory] || 'movers'; // fallback to movers
		
		setSelectedServiceCategory(serviceKey);
		setPrompt(serviceText);
		
		// Immediately send the message with service category
		if (serviceText.trim()) {
			addMessage(serviceText, serviceKey);
			setPrompt('');
		}
	};

	const handleStartOver = async () => {
		setIsStartingOver(true);
		try {
			const userId = auth.currentUser?.uid;
			if (!userId) return;

			// Reset the user's session in Firestore
			await deleteDoc(doc(firestore, 'users', userId));
		} catch (error) {
			console.error('Error starting over:', error);
		} finally {
			setIsStartingOver(false);
		}
	};

	return (
        <View style={{ flex: 1 }}>
			{messages.length <= 1 && <AIWelcomeSection />}
			{messages.length <= 1 && <ServiceCategorySelector onSelectService={handleServiceSelect} />}
			
			<Card style={{ 
				flex: 1, 
				marginBottom: 20,
				backgroundColor: 'white',
				borderRadius: 16,
				overflow: 'hidden',
				shadowColor: '#000',
				shadowOffset: { width: 0, height: 2 },
				shadowOpacity: 0.1,
				shadowRadius: 8,
				elevation: 4
			}}>
				<VStack style={{ height: '100%' }}>
					<View style={{
						background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
						padding: 16,
						borderBottomWidth: 1,
						borderBottomColor: '#e9ecef'
					}}>
						<HStack style={{ alignItems: 'center', justifyContent: 'space-between' }}>
							<HStack style={{ alignItems: 'center' }}>
								<View style={{
									width: 40,
									height: 40,
									borderRadius: 20,
									backgroundColor: 'rgba(255, 255, 255, 0.2)',
									alignItems: 'center',
									justifyContent: 'center',
									marginRight: 12
								}}>
									<Icon name="chat" size={20} color="white" />
								</View>
								<View>
									<Text style={{ 
										color: 'white', 
										fontSize: 18, 
										fontWeight: 'bold' 
									}}>
										Chat with AI Assistant
									</Text>
									<Text style={{ 
										color: 'rgba(255, 255, 255, 0.8)', 
										fontSize: 12 
									}}>
										Ask me anything about your service needs
									</Text>
								</View>
							</HStack>
							{messages.length > 1 && (
								<Button 
									variant="ghost" 
									onPress={handleStartOver}
									disabled={isStartingOver}
									style={{ 
										paddingHorizontal: 12,
										paddingVertical: 8,
										backgroundColor: 'rgba(255, 255, 255, 0.2)',
										borderRadius: 8
									}}
								>
									<HStack style={{ alignItems: 'center' }}>
										{isStartingOver ? (
											<Icon name="loading" size={14} color="white" />
										) : (
											<Icon name="refresh" size={14} color="white" />
										)}
										<Text style={{ 
											marginLeft: 4, 
											color: 'white', 
											fontSize: 12,
											fontWeight: '500'
										}}>
											{isStartingOver ? 'Resetting...' : 'Start Over'}
										</Text>
									</HStack>
								</Button>
							)}
						</HStack>
					</View>
					
					<ScrollView style={{ flex: 1, marginBottom: 16 }}>
						<MessageBox 
							isIncoming={true}
							message="Hi! I'm your ServiceSaver AI assistant. I can help you negotiate better deals on ANY service - moving, internet/phone, insurance, healthcare, auto services, home repairs, education, and more! Just tell me what service you need help with and I'll create a custom strategy. For example: 'I need cheaper car insurance' or 'Help me negotiate moving costs' or 'I want a better phone plan.'"
							showAvatar={messages.length == 0}
						/>
						{messages.map((message, index) => (
							<MessageBox key={index}
								isIncoming={message.role == 'assistant'} 
								message={message.content}
								showAvatar={message.role == 'assistant' && index >= messages.length - 2}
							/>
						))}
					</ScrollView>
					
					<View style={{
						backgroundColor: '#f8f9fa',
						padding: 16,
						borderTopWidth: 1,
						borderTopColor: '#e9ecef'
					}}>
						<VStack space={12}>
							<HStack space={8} style={{ alignItems: 'flex-end' }}>
								<View style={{ flex: 1 }}>
									<Input 
										placeholder="Describe what service you need help with..." 
										value={prompt} 
										onChangeText={setPrompt}
										style={{ 
											flex: 1,
											backgroundColor: 'white',
											borderRadius: 12,
											borderWidth: 1,
											borderColor: '#e9ecef',
											paddingHorizontal: 16,
											paddingVertical: 12,
											fontSize: 14
										}}
										multiline
										numberOfLines={2}
									/>
								</View>
								<Button 
									onPress={() => { 
										if (prompt.trim()) {
											addMessage(prompt, selectedServiceCategory || undefined); 
											setPrompt(''); 
										}
									}}
									disabled={!prompt.trim()}
									style={{
										backgroundColor: prompt.trim() ? '#667eea' : '#adb5bd',
										borderRadius: 12,
										paddingHorizontal: 16,
										paddingVertical: 12,
										minWidth: 80
									}}
								>
									<HStack style={{ alignItems: 'center' }}>
										<Icon name="send" size={16} color="white" />
										<Text style={{ 
											marginLeft: 4, 
											color: 'white',
											fontWeight: '600',
											fontSize: 14
										}}>
											Send
										</Text>
									</HStack>
								</Button>
							</HStack>
							<View style={{
								backgroundColor: '#e3f2fd',
								borderRadius: 8,
								padding: 12,
								borderLeftWidth: 4,
								borderLeftColor: '#2196f3'
							}}>
								<HStack style={{ alignItems: 'center' }}>
									<Icon name="lightbulb" size={16} color="#2196f3" />
									<Text style={{ 
										fontSize: 12, 
										color: '#1976d2', 
										marginLeft: 8,
										fontWeight: '500'
									}}>
										💡 Tip: Be specific about your needs, timeline, and budget for better results
									</Text>
								</HStack>
							</View>
						</VStack>
					</View>
				</VStack>
			</Card>
        </View>
	)
}