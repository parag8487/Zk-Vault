export const ATTRIBUTES = [
  { id: 'age', label: 'Age is over 18', hint: 'Without revealing the date of birth' },
  { id: 'id_valid', label: 'Holds a valid ID document', hint: 'Without revealing the document number' },
  { id: 'not_sanctioned', label: 'Not on a sanctions list', hint: 'Without revealing name or nationality' },
];

export const MOCK_VERIFIERS = ['Uniswap', 'Aave', 'Compound', 'Gitcoin', 'Worldcoin'];

export const attributeIdToLabel: Record<string, string> = ATTRIBUTES.reduce(
  (acc, attr) => {
    acc[attr.id] = attr.label;
    return acc;
  },
  {} as Record<string, string>
);
