const { reporter, flow, handler, mock } = require('pactum');
const pf = require('pactum-flow-plugin');
const { like } = require('pactum-matchers');

function addFlowReporter() {
  pf.config.url = 'http://localhost:8080'; // pactum flow server url
  pf.config.projectId = 'ebacStore-front';
  pf.config.projectName = 'ebac Store - Front';
  pf.config.version = '1.0.1';
  pf.config.username = 'scanner';
  pf.config.password = 'scanner';
  reporter.add(pf.reporter);
}

// global before
before(async () => {
    await mock.start(4000);
    addFlowReporter();
});

// global after
after(async () => {
    await mock.stop();
    await reporter.end();
});

handler.addInteractionHandler('Login Response', () =>{
    return{
        provider:'ebacStore-api',
        flow: 'login',
        request: {
            method:'POST',
            path:'/public/authUser',
            body:{
                "email":"admin@admin.com",
                "password": "admin123"
            },
        },
        response:{
            status: 200,
            body:{
                "success": true,
                "message": "login successfully",
                "data": {
                    "_id": "679f50eb0cf0a913258b286c",
                    "role": "admin",
                    "profile": {
                        "firstName": "admin"
                    },
                    "email": "admin@admin.com",
                    "token": like("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjp7Il9pZCI6IjY3OWY1MGViMGNmMGE5MTMyNThiMjg2YyIsImVtYWlsIjoiYWRtaW5AYWRtaW4uY29tIiwicm9sZSI6ImFkbWluIn0sImlhdCI6MTc3NjI2MzkxMCwiZXhwIjoxNzc2MzUwMzEwfQ.XwBv0Yu4xxDBoEIWulL6UrYMJumW0Gd4mvBY07lj3U4")
                }
            }
        }
    }
})

it('Teste de Front - Deve logar corretamente', async() => {
    await flow("login")
    .useInteraction('Login Response')
        .post('http://localhost:4000/public/authUser')
        .withJson({
            "email": "admin@admin.com",
            "password": "admin123"
        })
        .expectStatus(200)
        .expectJson('success', true)
});
