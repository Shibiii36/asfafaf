/**
 * EmbedX Solutions — Official Portfolio Capabilities Registry
 * Strictly derived from: https://portfolio-website-theta-ecru.vercel.app/
 * Do not invent capabilities not listed here.
 */

export const EMBEDX_PORTFOLIO = [
  {
    id: 'akvaratan',
    name: 'AKVARATAN (Intelligent Water Management System)',
    category: 'iot',
    targetIndustries: ['utilities', 'water treatment', 'municipal', 'manufacturing', 'chemical', 'food processing', 'agriculture', 'industrial plants'],
    keywords: ['water', 'tank', 'pump', 'fluid', 'ultrasonic', 'level', 'liquid', 'utility', 'pipeline', 'flow', 'dry-run', 'reservoir'],
    clientReference: 'Tata Power',
    description: 'An advanced water monitoring system purpose-built for industrial and utility applications. Provides real-time tank level measurement via ultrasonic sensing, remote pump control through a dedicated mobile app, and operates autonomously over SIM/GSM networks (eliminating WiFi dependency for remote site reliability). Includes dry-run protection to safeguard pump motors.',
    keyFeatures: [
      'Dry-run protection to safeguard pump motors',
      'SIM/GSM based autonomous connectivity (works without WiFi infrastructure)',
      'Auto & Manual remote pump control modes',
      'Real-time tank level % display on custom mobile dashboard',
      'On-board LCD for local status display'
    ],
    technologies: ['GSM/SIM', 'Ultrasonic Sensing', 'Custom Mobile App', 'Embedded C', 'Industrial IoT'],
    relevantProblem: 'Managing water or fluid reservoirs across distributed or remote facilities without reliable Wi-Fi, preventing pump dry-run failures, and eliminating manual tank level inspection.',
    pitchAngle: 'remote SIM/GSM-based fluid level monitoring and automated pump control to prevent dry-run damage and eliminate manual checks'
  },
  {
    id: 'pmc-robot',
    name: 'PMC Robot (Breaker Status 2-Factor Authentication Robot)',
    category: 'robotics',
    targetIndustries: ['power generation', 'electrical substations', 'heavy manufacturing', 'oil & gas', 'metallurgy', 'utilities', 'mining', 'energy transmission'],
    keywords: ['substation', 'breaker', 'switchgear', 'scada', 'high-voltage', 'electrical panel', 'safety', 'robot', 'camera', 'inspection', 'accident prevention', 'control room'],
    clientReference: 'Leading Industrial Enterprises',
    description: 'Engineered to prevent industrial accidents caused by SCADA misinterpretation, the PMC Robot physically visits and verifies breaker status with onboard cameras and sensors. Control room engineers remotely monitor actual breaker states in real-time from anywhere in the world, creating a critical safety layer between human decision-making and high-voltage equipment.',
    keyFeatures: [
      'Physical 2-Factor Authentication for high-voltage breaker status verification',
      'Prevents catastrophic accidents from SCADA sensor misinterpretation',
      'IoT enabled for global remote control and teleoperation',
      'Real-time live visual feed directly to control room engineers',
      'Autonomous navigation to breaker panels within industrial environments'
    ],
    technologies: ['Robotics', 'Computer Vision', 'SCADA Integration', 'Autonomous Navigation', 'Industrial IoT'],
    relevantProblem: 'Risk of high-voltage switching accidents due to SCADA sensor errors or lack of direct visual verification in hazardous breaker control rooms.',
    pitchAngle: 'autonomous robotic visual inspection and physical 2-factor verification of electrical switchgears to eliminate SCADA blind spots and enhance safety'
  },
  {
    id: 'bvm-system',
    name: 'BVM System (Battery Voltage Monitoring for Forklifts & Material Handling)',
    category: 'energy',
    targetIndustries: ['warehousing', 'logistics', 'supply chain', 'freight', 'heavy manufacturing', 'cold storage', 'distribution centers', 'automotive', 'material handling'],
    keywords: ['forklift', 'battery', 'warehouse', 'logistics', 'fleet', 'soc', 'state of charge', 'material handling', 'pallet truck', 'voltage monitoring', 'downtime'],
    clientReference: 'Logistics & Warehouse Operators',
    description: 'A precision IoT system designed for forklift and material handling battery management in industrial facilities. Measures per-cell voltages and calculates accurate State of Charge (SOC) in real-time, enabling warehouse and logistics operators to optimize battery health, prevent unexpected shutdowns, and extend battery lifespan significantly.',
    keyFeatures: [
      'Per-cell voltage monitoring (Cell 1–4+ precision sensing)',
      'Accurate State of Charge (SOC) % calculation and real-time display',
      'Fully programmable & user-configurable warning thresholds',
      'Custom mobile app with live fleet battery health dashboard',
      'Prevents costly forklift downtime and premature battery cell failure'
    ],
    technologies: ['IoT', 'Battery Management System (BMS)', 'Custom Mobile App', 'ADC Precision Sensing'],
    relevantProblem: 'Unexpected forklift downtime, premature battery degradation, and lack of real-time visibility into fleet state-of-charge across warehouse floors.',
    pitchAngle: 'precision per-cell battery monitoring and real-time SOC tracking to prevent unexpected forklift shutdowns and extend battery service life'
  },
  {
    id: 'smart-energy-gateway',
    name: 'Smart Energy Meter Gateway (Secure SCADA Telemetry Pipeline)',
    category: 'energy',
    targetIndustries: ['solar', 'renewable energy', 'power utilities', 'large scale manufacturing', 'steel mills', 'textiles', 'cement plants', 'smart grids'],
    keywords: ['energy', 'meter', 'modbus', 'scada', 'telemetry', 'cybersecurity', 'fiber optic', 'power consumption', 'substation', 'data acquisition', 'grid'],
    clientReference: 'Enterprise Energy Providers',
    description: 'Engineered specifically to address energy data security threats in SCADA environments, this gateway provides a completely isolated, cybersecure data acquisition pipeline. Operating over Modbus TCP protocol with fiber optic capability, it transmits critical energy telemetry over 1,000+ kilometers, making it ideal for large-scale utility and industrial deployments.',
    keyFeatures: [
      'Cybersecure isolated data acquisition pipeline for industrial SCADA',
      'Modbus TCP protocol for seamless industrial equipment compatibility',
      'Fiber optic transmission capability for ultra-long range (1,000+ km)',
      'Multi-meter monitoring (SM1, SM2…) simultaneously on one gateway',
      'Touchscreen TFT local display with smart user interface'
    ],
    technologies: ['Modbus TCP', 'Fiber Optic Communication', 'ESP-NOW', 'SCADA Integration', 'Industrial Cybersecurity'],
    relevantProblem: 'Vulnerabilities in energy data transmission, legacy SCADA integration challenges, or needing reliable long-range multi-meter telemetry across large industrial campuses.',
    pitchAngle: 'cybersecure, isolated Modbus TCP data acquisition gateways capable of fiber-optic telemetry over long distances for robust energy monitoring'
  },
  {
    id: 'smartzly',
    name: 'Smartzly (Global Industrial Appliance & Machinery Controller)',
    category: 'automation',
    targetIndustries: ['machinery manufacturers', 'industrial automation', 'equipment builders', 'packaging', 'textiles', 'plastics processing', 'heavy equipment', 'agriculture'],
    keywords: ['appliance', 'machinery', 'automation', 'remote control', 'smartlife', 'circuit breaker', 'mcb', 'cloud', 'relay', 'equipment', 'heavy load'],
    clientReference: 'Industrial Equipment Builders',
    description: 'Brings industrial automation into the palm of your hand. Control heavy industrial appliances, machinery, and equipment from anywhere in the world via the SmartLife app ecosystem. Features hardened enclosures, illuminated touch controls, and integrated safety MCB circuit breakers, bridging legacy industrial infrastructure with modern IoT connectivity.',
    keyFeatures: [
      'Global remote control via the SmartLife cloud & app ecosystem',
      'Hardened IP-rated industrial enclosure for harsh plant environments',
      'Illuminated capacitive touch buttons for local operator control',
      'Integrated safety MCB circuit breakers for electrical load protection',
      'Multi-channel independent control (4+ high-power channels)'
    ],
    technologies: ['SmartLife Cloud', 'Wi-Fi/Cloud IoT', 'Industrial MCB Breakers', 'Capacitive Touch UI', 'Automation Relays'],
    relevantProblem: 'Legacy industrial equipment lacking remote connectivity, or requiring retrofitted IoT control with integrated high-load circuit breaker safety.',
    pitchAngle: 'retrofitted cloud-based machinery control with hardened industrial enclosures and integrated MCB safety breakers for global remote operability'
  },
  {
    id: '3d-printing',
    name: 'Professional 3D Printed Products & Custom Enclosures',
    category: '3d-printing',
    targetIndustries: ['electronics design', 'hardware startups', 'medical devices', 'automotive parts', 'consumer goods', 'product design', 'aerospace prototyping', 'industrial tooling'],
    keywords: ['3d print', 'enclosure', 'prototype', 'additive manufacturing', 'fdm', 'cad', 'jigs', 'fixtures', 'casing', 'low-volume', 'rapid prototyping', 'pla', 'petg'],
    clientReference: 'Hardware Developers & Industrial Designers',
    description: 'Professional-grade FDM 3D printing for prototypes, custom enclosures, decorative items, jigs, fixtures, and low-volume production runs. Delivers exceptional surface finish and structural accuracy for electronics enclosures and rapid hardware development.',
    keyFeatures: [
      'Professional-grade FDM additive manufacturing',
      'Custom durable enclosures for PCBs and electronic devices',
      'Rapid prototyping for accelerating product development cycles',
      'Custom manufacturing jigs and assembly fixtures',
      'Low-volume bridge production runs without mold tooling costs'
    ],
    technologies: ['FDM 3D Printing', 'CAD Design', 'Industrial Grade PLA/PETG', 'Rapid Prototyping'],
    relevantProblem: 'High tooling and molding costs for custom hardware enclosures, or needing rapid physical iteration for new electronic product designs.',
    pitchAngle: 'rapid precision 3D printing and custom electronic enclosure manufacturing to accelerate product prototyping without expensive tooling'
  },
  {
    id: 'kekda-robot',
    name: 'Kekda Hexapod (Mechatronics & Robotics R&D Platform)',
    category: 'robotics',
    targetIndustries: ['robotics r&d', 'defense tech', 'inspection services', 'academic research', 'specialized automation', 'hazardous environment exploration'],
    keywords: ['hexapod', 'walking robot', 'servo', 'biomimetic', 'kinematics', 'mechatronics', 'multi-leg', 'custom robotics', 'algorithm', 'inspection'],
    clientReference: 'Advanced Research & Automation Labs',
    description: 'A fully 3D-printed six-legged walking robot featuring 12+ servo motors for fluid biomimetic locomotion. Designed as an R&D and demonstration platform showcasing EmbedX Solutions\' integrated capabilities in mechanical design, 3D printing precision, embedded firmware, and real-time inverse kinematics algorithms.',
    keyFeatures: [
      'Fully 3D-printed structural mechanical assembly',
      '12+ synchronized servo motors for biomimetic walking gait',
      'Real-time inverse kinematics (IK) control algorithms',
      'Wireless remote teleoperation interface',
      'Platform for custom hazardous terrain inspection payloads'
    ],
    technologies: ['Multi-Servo Control', '3D Printed Robotics', 'Inverse Kinematics', 'Wireless Telemetry', 'Mechatronics'],
    relevantProblem: 'Need for specialized custom robotics, multi-axis motion control, or navigating unstructured terrain where wheeled robots fail.',
    pitchAngle: 'custom mechatronics engineering and multi-axis robotic control systems for specialized automated locomotion and inspection challenges'
  }
];

export const COMPANY_METRICS = {
  productsBuilt: '7+',
  remoteControlRange: '1,000+ km',
  cybersecureArchitecture: '100%',
  monitoringUptime: '24/7',
  notableClient: 'Tata Power',
  accidentsSinceDeployment: '0%'
};
