export function getUpdatePetPayload(petId = 10) {
  return JSON.stringify({
    id: petId,
    name: `doggie_${__VU}_${__ITER}`,
    category: {
      id: 1,
      name: 'Dogs',
    },
    photoUrls: ['https://example.com/dog.png'],
    tags: [
      {
        id: 1,
        name: 'friendly',
      },
    ],
    status: 'available',
  });
}