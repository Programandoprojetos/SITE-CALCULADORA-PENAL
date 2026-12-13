// Tabela inicial: usada enquanto o projeto ainda não estiver conectado ao Firestore.
export const initialCategories = [
      {name:'Crimes graves',crimes:[['Homicídio','Assassinato de pessoa',30,12000,false],['Sequestro','Privação de liberdade',25,10000,false],['Roubo a Banco','Assalto a instituição financeira',35,15000,false],['Tráfico de Drogas','Venda de substâncias ilícitas',40,20000,false],['Assassinato em Massa','Múltiplos homicídios',60,50000,false],['Corrupção','Abuso de poder público',45,25000,false]]},
      {name:'Crimes de armas e propriedade',crimes:[['Porte Ilegal de Arma Leve','Pistola, revólver',12,5000,false],['Porte Ilegal de Arma Pesada','Rifle, metralhadora',18,7000,false],['Estelionato','Obtenção de vantagem por fraude',8,3000,false],['Lavagem de Dinheiro','Ocultação de valores ilícitos',15,7000,false],['Furto','Subtração de propriedade',5,2000,false]]},
      {name:'Crimes contra a ordem pública',crimes:[['Desacato','Ofensa a autoridade',3,1000,false],['Resistência à Prisão','Oposição à detenção',10,5000,false],['Fuga da Abordagem Policial','Evasão durante perseguição',12,6000,false],['Suborno','Oferta de vantagem indevida',20,8000,false]]},
      {name:'Infrações de trânsito',crimes:[['Direção Perigosa','Condução imprudente',6,2500,false],['Embriaguez ao Volante','Dirigir sob efeito de álcool',8,3000,false],['Alta Velocidade','Excesso de velocidade',4,1500,false]]},
      {name:'Organização criminosa',crimes:[['Formação de Quadrilha','Associação para fins criminosos',24,12000,false],['Associação Criminosa','Organização estruturada',30,15000,false]]}
    ];

