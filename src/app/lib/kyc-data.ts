export const ATTRIBUTES = [
  { id: 'age', label: 'Age is over 18' },
  { id: 'id_valid', label: 'Is a valid ID document' },
  { id: 'not_sanctioned', label: 'Not on a sanctions list' },
];

export const MOCK_VERIFIERS = ['Uniswap', 'Aave', 'Compound', 'Gitcoin', 'Worldcoin'];

export const attributeIdToLabel: Record<string, string> = ATTRIBUTES.reduce(
  (acc, attr) => {
    acc[attr.id] = attr.label;
    return acc;
  },
  {} as Record<string, string>
);
