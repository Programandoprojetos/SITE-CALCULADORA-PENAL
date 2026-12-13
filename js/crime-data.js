// Crime: nome, descrição, meses, multa, inafiançável, valor da fiança (null = não cadastrado).
// Tabela inicial: usada enquanto o projeto ainda não estiver conectado ao Firestore.
export const initialCategories = [
      {name:'Crimes graves',crimes:[['Homicídio','Assassinato de pessoa',30,12000,false,null],['Sequestro','Privação de liberdade',25,10000,false,null],['Roubo a Banco','Assalto a instituição financeira',35,15000,false,null],['Tráfico de Drogas','Venda de substâncias ilícitas',40,20000,false,null],['Assassinato em Massa','Múltiplos homicídios',60,50000,false,null],['Corrupção','Abuso de poder público',45,25000,false,null]]},
      {name:'Crimes de armas e propriedade',crimes:[['Porte Ilegal de Arma Leve','Pistola, revólver',12,5000,false,null],['Porte Ilegal de Arma Pesada','Rifle, metralhadora',18,7000,false,null],['Estelionato','Obtenção de vantagem por fraude',8,3000,false,null],['Lavagem de Dinheiro','Ocultação de valores ilícitos',15,7000,false,null],['Furto','Subtração de propriedade',5,2000,false,null]]},
      {name:'Crimes contra a ordem pública',crimes:[['Desacato','Ofensa a autoridade',3,1000,false,null],['Resistência à Prisão','Oposição à detenção',10,5000,false,null],['Fuga da Abordagem Policial','Evasão durante perseguição',12,6000,false,null],['Suborno','Oferta de vantagem indevida',20,8000,false,null]]},
      {name:'Infrações de trânsito',crimes:[['Direção Perigosa','Condução imprudente',6,2500,false,null],['Embriaguez ao Volante','Dirigir sob efeito de álcool',8,3000,false,null],['Alta Velocidade','Excesso de velocidade',4,1500,false,null]]},
      {name:'Organização criminosa',crimes:[['Formação de Quadrilha','Associação para fins criminosos',24,12000,false,null],['Associação Criminosa','Organização estruturada',30,15000,false,null]]}
    ];

