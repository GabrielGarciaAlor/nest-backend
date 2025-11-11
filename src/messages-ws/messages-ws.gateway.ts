import { OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { MessagesWsService } from './messages-ws.service';
import { Server, Socket } from 'socket.io';
import { NewMessageDto } from './dtos/new-message.dto';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from 'src/auth/interfaces/jwt-payload.interface';

//con lo que tenemos implementado aqui ya vamos a poder a estar escuchando en tiempo real
@WebSocketGateway({ cors: true  })
//estas dos interfaces implementadas nos va dar el poder de saber cuando un clientes se conecte o desconecte
export class MessagesWsGateway implements OnGatewayConnection, OnGatewayDisconnect{

  @WebSocketServer() wsServer: Server; // tiene la informacion de todos los clientes conectados

  constructor(
    private readonly messagesWsService: MessagesWsService,
    private readonly jwtService: JwtService
  ) {}

  //el cliente es la persona(aplicacion web  o aplciacion movil es decir el front) que se esta conectado
  async handleConnection(client: Socket, ...args: any[]) {

    const token = client.handshake.headers.authentication as string; //obtener el token o los header que mande el cliente front 
    let payload: JwtPayload;

    try {
      //obtener lo que grabamos en el json web token
      payload = this.jwtService.verify(token);
      await this.messagesWsService.registerClient( client, payload.id );
    } catch (error) {
      client.disconnect();
      return;
    }



    // console.log("cliente conectado", client.id);

    // console.log({ conectados: this.messagesWsService.getConnectedClients()});

    this.wsServer.emit('clients-updated', this.messagesWsService.getConnectedClients());//esto va emmitir a todos los clientes conectados, de que hubo nuevos clientes conectados
  }

  //El clientes es la personas que se esta desconectando
  handleDisconnect(client: Socket) {
    // console.log("cliente desconectado", client.id);
    this.messagesWsService.removeClient(client.id);

    // console.log({ conectados: this.messagesWsService.getConnectedClients()});

    this.wsServer.emit('clients-updated', this.messagesWsService.getConnectedClients());//esto va emmitir a todos los clientes conectados, de que hubo nuevos clientes conectados
  }

  //vamos a escuchar el evento emitido desde el front message-front-client
  @SubscribeMessage('message-front-client')
  handledMessageFrontClient(client: Socket, payload: NewMessageDto) {

    //message-from-server vamos a emitir al cliente lo mismo que escribe a la persona que mando el mensaje
    //! Emite unicamente al cliente que mando el mensaje
    // client.emit('message-from-server', {
    //   fullName: 'Soy Yo!',
    //   message: payload.message
    // });

     //! Emitir a todos MENOS al cliente que manda el mensaje desde el front  
    // client.broadcast.emit('message-from-server', {
    //   fullName: 'Soy Yo!',
    //   message: payload.message
    // });

     //! Emitir a todos incluyendo el mismo cliente que lo envio
     this.wsServer.emit('message-from-server', {
      fullName: this.messagesWsService.getUserFullNameBySocketId(client.id),
      message: payload.message
    });
  }

}
