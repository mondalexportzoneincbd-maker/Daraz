import React, { useState } from 'react';
import Modal from './Modal';

const PrivacyPolicyModal = ({ onClose, showFullPolicy }) => {
  const [expandedSections, setExpandedSections] = useState({});
  const [showFullContent, setShowFullContent] = useState(showFullPolicy || false);

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const sections = [
    {
      id: 'controller',
      title: 'Data controller',
      content: 'MONDAL EXPORT ZONE, BD',
      expandedContent: 'MONDAL EXPORT ZONE is a registered entity operating under the laws of Bangladesh. Our headquarters are located at [Address]. For any data protection concerns, you can contact our Data Protection Officer at dpo@mondalexport.com.'
    },
    {
      id: 'purposes',
      title: 'Purposes and legal basis',
      content: 'We need to use your data to identify you as a user and give you access to the services and functions we offer to our registered users. We will be entitled by the execution of the conditions of use of the platform.',
      expandedContent: 'The legal basis for processing your personal data is the performance of our contractual obligations to you under our Terms of Service. We may also process your data based on legitimate interests, such as improving our services, security, and fraud prevention. In some cases, we may rely on your consent for specific processing activities.'
    },
    {
      id: 'recipients',
      title: 'Data recipients',
      content: 'We work with suppliers within and outside the Asia who support us in the service and maintenance of the platform, and we do so with appropriate guarantees and while preserving the security of your data.',
      expandedContent: 'Your data may be shared with: 1) Service providers (hosting, analytics, payment processing), 2) Legal authorities when required by law, 3) Business transfers in case of merger or acquisition. All third parties are vetted for compliance with data protection standards and we have Data Processing Agreements in place where required.'
    },
    {
      id: 'rights',
      title: 'Rights',
      content: 'You have the right to access, rectify, and delete your data, as well as other rights, as detailed in the additional information. Remember that you can edit your details in the "My Account" section.',
      expandedContent: 'Under applicable data protection laws, you have the right to: 1) Access your personal data, 2) Rectify inaccurate data, 3) Erasure ("right to be forgotten"), 4) Restrict processing, 5) Data portability, 6) Object to processing, and 7) Not be subject to automated decision-making. To exercise these rights, contact us at privacy@mondalexport.com.'
    }
  ];

  return (
    <Modal open={true} onClose={onClose} title="Basic information on Data Protection" size="lg">
      <div className="flex p-1 mt-2 mb-4 bg-gray-100 rounded-lg">
        <button
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${!showFullContent ? 'bg-white shadow-sm' : 'text-gray-600'}`}
          onClick={() => setShowFullContent(false)}
        >
          Summary View
        </button>
        <button
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${showFullContent ? 'bg-white shadow-sm' : 'text-gray-600'}`}
          onClick={() => setShowFullContent(true)}
        >
          Full Policy
        </button>
      </div>

      <div className="pr-2 mt-2 overflow-y-auto custom-scrollbar">
        {showFullContent ? (
          <div className="py-2 space-y-5 text-gray-700">
            {sections.map((section) => (
              <div key={section.id} className="p-4 transition-colors border border-gray-200 rounded-lg hover:border-gray-300">
                <button
                  className="flex items-center justify-between w-full text-left"
                  onClick={() => toggleSection(section.id)}
                  aria-expanded={expandedSections[section.id]}
                >
                  <h3 className="text-lg font-semibold text-gray-800">{section.title}</h3>
                  <svg className={`w-5 h-5 transition-transform ${expandedSections[section.id] ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                <div className="mt-2">
                  <p>{section.content}</p>
                </div>

                <div className={`overflow-hidden transition-all duration-300 ${expandedSections[section.id] ? 'max-h-96 mt-3' : 'max-h-0'}`}>
                  <p className="text-gray-600">{section.expandedContent}</p>
                  <div className="pt-3 mt-3 border-t border-gray-100">
                    <button className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-800">
                      Learn more
                      <svg className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <div className="p-4 border border-blue-100 rounded-lg bg-blue-50">
              <h3 className="text-lg font-semibold text-gray-800">Additional information</h3>
              <p className="mt-2">For more detailed information, please refer to our complete Privacy Policy document.</p>
              <div className="flex flex-wrap gap-3 mt-4">
                <button className="px-4 py-2 text-sm font-medium text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700">
                  Download Full Policy (PDF)
                </button>
                <button className="px-4 py-2 text-sm font-medium transition-colors border border-gray-300 rounded-lg hover:bg-gray-50">
                  Request Information via Email
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-2 space-y-4 text-gray-700">
            {sections.map((section) => (
              <div key={section.id}>
                <p className="font-semibold text-gray-800">{section.title}</p>
                <p>{section.content}</p>
                <button className="flex items-center mt-1 text-sm font-medium text-blue-600 hover:text-blue-800">
                  More info
                  <svg className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </div>
            ))}
            <div>
              <p className="font-semibold text-gray-800">Additional information</p>
              <p>For more information, please refer to our Privacy Policy.</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-200">
        <div className="flex items-center">
          <input type="checkbox" id="consent" className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500" />
          <label htmlFor="consent" className="ml-2 text-sm text-gray-700">I have read and understood the privacy policy</label>
        </div>
        <button className="px-5 py-2 font-medium text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700" onClick={onClose}>
          Accept & Continue
        </button>
      </div>
    </Modal>
  );
};

export default PrivacyPolicyModal;
